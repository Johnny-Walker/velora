const router = require('express').Router();
const { body, param, validationResult } = require('express-validator');
const prisma = require('../lib/prisma');
const auth   = require('../middleware/auth');
const { babyOwner } = require('../middleware/ownership');
const { validateDateOfBirth, validateWeight, validateGender, sanitizeString } = require('../middleware/validate');

router.use(auth);
const ok = (req, res, next) => { 
  const e = validationResult(req); 
  if (!e.isEmpty()) return res.status(400).json({ errors: e.array() }); 
  next(); 
};

// Get all babies
router.get('/', async (req, res) => {
  try { 
    const babies = await prisma.baby.findMany({ 
      where: { ownerId: req.user.id }, 
      orderBy: { createdAt: 'asc' },
      select: { id: true, name: true, dateOfBirth: true, weightLbs: true, gender: true, createdAt: true, updatedAt: true }
    }); 
    res.json(babies);
  } catch (e) { 
    console.error('Get babies error:', e);
    res.status(500).json({ error: 'Failed to fetch babies' }); 
  }
});

// Create baby
router.post('/', [
  body('name').trim().isLength({ min: 1, max: 100 }).withMessage('Name required (max 100 chars)'),
  body('dateOfBirth').optional().custom(validateDateOfBirth).withMessage('Invalid birth date'),
  body('weightLbs').optional().custom(validateWeight).withMessage('Weight must be 0-100 lbs'),
  body('gender').optional().custom(validateGender).withMessage('Gender must be male, female, or other'),
  ok
], async (req, res) => {
  try {
    const { name, dateOfBirth, weightLbs, gender } = req.body;
    
    const baby = await prisma.baby.create({ 
      data: { 
        ownerId: req.user.id, 
        name: sanitizeString(name, 100), 
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null, 
        weightLbs: weightLbs ? parseFloat(weightLbs) : null, 
        gender: gender ? sanitizeString(gender, 20).toLowerCase() : null 
      },
      select: { id: true, name: true, dateOfBirth: true, weightLbs: true, gender: true, createdAt: true }
    });
    res.status(201).json(baby);
  } catch (e) { 
    console.error('Create baby error:', e); 
    res.status(500).json({ error: 'Failed to create baby' }); 
  }
});

// Get baby by ID
router.get('/:id', [param('id').isUUID(), ok], babyOwner, async (req, res) => { 
  try { 
    const baby = await prisma.baby.findUnique({ 
      where: { id: req.params.id },
      select: { id: true, name: true, dateOfBirth: true, weightLbs: true, gender: true, createdAt: true, updatedAt: true }
    }); 
    if (!baby) return res.status(404).json({ error: 'Baby not found' });
    res.json(baby); 
  } catch (e) { 
    console.error('Get baby error:', e);
    res.status(500).json({ error: 'Failed to fetch baby' }); 
  } 
});

// Update baby
router.put('/:id', [
  param('id').isUUID(),
  body('name').optional().trim().isLength({ min: 1, max: 100 }),
  body('dateOfBirth').optional().custom(validateDateOfBirth),
  body('weightLbs').optional().custom(validateWeight),
  body('gender').optional().custom(validateGender),
  ok
], babyOwner, async (req, res) => {
  try {
    const { name, dateOfBirth, weightLbs, gender } = req.body;
    const data = {};
    if (name) data.name = sanitizeString(name, 100);
    if (dateOfBirth !== undefined) data.dateOfBirth = dateOfBirth ? new Date(dateOfBirth) : null;
    if (weightLbs !== undefined) data.weightLbs = weightLbs ? parseFloat(weightLbs) : null;
    if (gender !== undefined) data.gender = gender ? sanitizeString(gender, 20).toLowerCase() : null;
    
    const baby = await prisma.baby.update({ 
      where: { id: req.params.id }, 
      data,
      select: { id: true, name: true, dateOfBirth: true, weightLbs: true, gender: true, updatedAt: true }
    });
    res.json(baby);
  } catch (e) { 
    console.error('Update baby error:', e);
    res.status(500).json({ error: 'Failed to update baby' }); 
  }
});

// Delete baby
router.delete('/:id', [param('id').isUUID(), ok], babyOwner, async (req, res) => { 
  try { 
    await prisma.baby.delete({ where: { id: req.params.id } }); 
    res.json({ message: 'Baby deleted successfully' }); 
  } catch (e) { 
    console.error('Delete baby error:', e);
    res.status(500).json({ error: 'Failed to delete baby' }); 
  } 
});

module.exports = router;
