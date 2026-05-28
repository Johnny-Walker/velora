const router = require('express').Router();
const { body, param, validationResult } = require('express-validator');
const prisma = require('../lib/prisma');
const auth   = require('../middleware/auth');
const { babyOwner, logOwner } = require('../middleware/ownership');

router.use(auth);
const ok = (req, res, next) => { 
  const e = validationResult(req); 
  if (!e.isEmpty()) return res.status(400).json({ errors: e.array() }); 
  next(); 
};

// Get sleep logs for baby
router.get('/baby/:babyId', [param('babyId').isUUID(), ok], babyOwner, async (req, res) => {
  try { 
    const logs = await prisma.sleepLog.findMany({ 
      where: { babyId: req.params.babyId, ownerId: req.user.id }, 
      orderBy: { startTime: 'desc' }, 
      take: 50 // Pagination limit
    }); 
    res.json(logs);
  } catch (e) { 
    console.error('Get sleep logs error:', e);
    res.status(500).json({ error: 'Failed to fetch sleep logs' }); 
  }
});

// Start sleep
router.post('/start', [
  body('babyId').isUUID().notEmpty(),
  body('notes').optional().trim().isLength({ max: 500 }),
  ok
], async (req, res) => {
  try {
    const { babyId, notes } = req.body;
    
    // Verify baby ownership
    const baby = await prisma.baby.findUnique({ where: { id: babyId } });
    if (!baby || baby.ownerId !== req.user.id) return res.status(403).json({ error: 'Access denied' });
    
    // Check if there's already an active sleep log (not ended)
    const active = await prisma.sleepLog.findFirst({
      where: { babyId, ownerId: req.user.id, endTime: null }
    });
    if (active) return res.status(409).json({ error: 'Sleep already in progress' });
    
    const log = await prisma.sleepLog.create({ 
      data: { 
        babyId, 
        ownerId: req.user.id, 
        startTime: new Date(), 
        notes: notes ? notes.trim().slice(0, 500) : null
      } 
    });
    res.status(201).json(log);
  } catch (e) { 
    console.error('Start sleep error:', e); 
    res.status(500).json({ error: 'Failed to start sleep' }); 
  }
});

// Pause sleep
router.patch('/:id/pause', [param('id').isUUID(), ok], logOwner('sleepLog'), async (req, res) => { 
  try { 
    const log = await prisma.sleepLog.update({ 
      where: { id: req.params.id }, 
      data: { isPaused: true, pausedAt: new Date() } 
    }); 
    res.json(log);
  } catch (e) { 
    console.error('Pause sleep error:', e);
    res.status(500).json({ error: 'Failed to pause sleep' }); 
  } 
});

// Resume sleep
router.patch('/:id/resume', [param('id').isUUID(), ok], logOwner('sleepLog'), async (req, res) => { 
  try { 
    const log = await prisma.sleepLog.update({ 
      where: { id: req.params.id }, 
      data: { isPaused: false, pausedAt: null } 
    }); 
    res.json(log);
  } catch (e) { 
    console.error('Resume sleep error:', e);
    res.status(500).json({ error: 'Failed to resume sleep' }); 
  } 
});

// Stop sleep
router.patch('/:id/stop', [param('id').isUUID(), ok], logOwner('sleepLog'), async (req, res) => {
  try {
    const log = await prisma.sleepLog.findUnique({ where: { id: req.params.id } });
    if (!log) return res.status(404).json({ error: 'Sleep log not found' });
    if (log.endTime) return res.status(400).json({ error: 'Sleep already stopped' });
    
    const end = new Date();
    const durationMinutes = Math.floor((end.getTime() - log.startTime.getTime()) / 60000);
    
    // Validate duration (reasonable bounds)
    if (durationMinutes < 1) return res.status(400).json({ error: 'Sleep duration too short' });
    if (durationMinutes > 24 * 60) return res.status(400).json({ error: 'Sleep duration too long' });
    
    const updated = await prisma.sleepLog.update({ 
      where: { id: req.params.id }, 
      data: { endTime: end, durationMinutes, isPaused: false, pausedAt: null } 
    });
    res.json(updated);
  } catch (e) { 
    console.error('Stop sleep error:', e); 
    res.status(500).json({ error: 'Failed to stop sleep' }); 
  }
});

// Delete sleep log
router.delete('/:id', [param('id').isUUID(), ok], logOwner('sleepLog'), async (req, res) => { 
  try { 
    await prisma.sleepLog.delete({ where: { id: req.params.id } }); 
    res.json({ message: 'Sleep log deleted' }); 
  } catch (e) { 
    console.error('Delete sleep error:', e);
    res.status(500).json({ error: 'Failed to delete sleep log' }); 
  } 
});

module.exports = router;
