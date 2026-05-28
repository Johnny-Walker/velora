const router  = require('express').Router();
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const { v4: uuid } = require('uuid');
const { body, validationResult } = require('express-validator');
const prisma  = require('../lib/prisma');
const auth    = require('../middleware/auth');
const { validatePassword, validateEmail } = require('../middleware/validate');

const ok = (req, res, next) => {
  const e = validationResult(req);
  if (!e.isEmpty()) return res.status(400).json({ errors: e.array() });
  next();
};

const tokens = async (userId) => {
  const accessToken  = jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '15m' });
  const refreshToken = uuid();
  await prisma.refreshToken.create({ 
    data: { token: refreshToken, userId, expiresAt: new Date(Date.now() + 30*24*60*60*1000) } 
  });
  return { accessToken, refreshToken };
};

// Register
router.post('/register', [
  body('email').isEmail().normalizeEmail(),
  body('password').custom(validatePassword).withMessage('Password must be 8+ chars, contain 1 digit, 1 lowercase, 1 uppercase'),
  ok
], async (req, res) => {
  try {
    const { email, password, name } = req.body;
    
    // Check if email already exists
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(409).json({ error: 'Email already registered' });
    
    // Create user with hashed password
    const user = await prisma.user.create({ 
      data: { 
        email, 
        passwordHash: await bcrypt.hash(password, 12), 
        name: name ? String(name).trim().slice(0, 100) : null 
      }, 
      select: { id: true, email: true, name: true, gentleMode: true } 
    });
    
    res.status(201).json({ user, ...(await tokens(user.id)) });
  } catch (e) { 
    console.error('Register error:', e); 
    res.status(500).json({ error: 'Registration failed' }); 
  }
});

// Login
router.post('/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
  ok
], async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    res.json({ 
      user: { id: user.id, email: user.email, name: user.name, gentleMode: user.gentleMode }, 
      ...(await tokens(user.id)) 
    });
  } catch (e) { 
    console.error('Login error:', e); 
    res.status(500).json({ error: 'Login failed' }); 
  }
});

// Refresh token
router.post('/refresh', async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) return res.status(401).json({ error: 'No refresh token' });
  
  try {
    const stored = await prisma.refreshToken.findUnique({ where: { token: refreshToken } });
    if (!stored) return res.status(401).json({ error: 'Token not found' });
    if (stored.expiresAt < new Date()) return res.status(401).json({ error: 'Token expired' });
    
    // Revoke old token and issue new one
    await prisma.refreshToken.delete({ where: { token: refreshToken } });
    res.json(await tokens(stored.userId));
  } catch (e) { 
    console.error('Refresh error:', e); 
    res.status(500).json({ error: 'Token refresh failed' }); 
  }
});

// Get current user
router.get('/me', auth, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({ 
      where: { id: req.user.id }, 
      select: { id: true, email: true, name: true, gentleMode: true, createdAt: true } 
    });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (e) { 
    console.error('Me error:', e); 
    res.status(500).json({ error: 'Failed to fetch user' }); 
  }
});

// Update gentle mode
router.patch('/gentle-mode', auth, [
  body('gentleMode').isBoolean(),
  ok
], async (req, res) => {
  try {
    const user = await prisma.user.update({ 
      where: { id: req.user.id }, 
      data: { gentleMode: req.body.gentleMode }, 
      select: { id: true, gentleMode: true } 
    });
    res.json(user);
  } catch (e) { 
    console.error('Gentle mode error:', e); 
    res.status(500).json({ error: 'Failed to update gentle mode' }); 
  }
});

// Logout
router.post('/logout', auth, async (req, res) => {
  try {
    const { refreshToken } = req.body;
    
    // Revoke the refresh token if provided
    if (refreshToken) {
      await prisma.refreshToken.deleteMany({ where: { token: refreshToken } }).catch(() => {});
    }
    
    // Optionally: revoke all tokens for this user
    // await prisma.refreshToken.deleteMany({ where: { userId: req.user.id } });
    
    res.json({ message: 'Logged out successfully' });
  } catch (e) { 
    console.error('Logout error:', e); 
    res.status(500).json({ error: 'Logout failed' }); 
  }
});

module.exports = router;
