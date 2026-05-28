const router = require('express').Router();
const { body, validationResult } = require('express-validator');
const prisma = require('../lib/prisma');
const auth   = require('../middleware/auth');

router.use(auth);
const ok = (req, res, next) => { const e = validationResult(req); if (!e.isEmpty()) return res.status(400).json({ errors: e.array() }); next(); };

router.get('/', async (req, res) => {
  try { res.json(await prisma.note.findMany({ where: { userId: req.user.id, ...(req.query.babyId && { babyId: req.query.babyId }) }, orderBy: { date: 'desc' } })); }
  catch { res.status(500).json({ error: 'Failed' }); }
});

router.post('/', [body('content').trim().isLength({ min: 1, max: 2000 }), body('category').isIn(['QUESTION','SYMPTOM','MILESTONE','OBSERVATION']), ok], async (req, res) => {
  try {
    const { content, category, babyId } = req.body;
    if (babyId) {
      const b = await prisma.baby.findUnique({ where: { id: babyId } });
      if (!b || b.ownerId !== req.user.id) return res.status(403).json({ error: 'Access denied' });
    }
    res.status(201).json(await prisma.note.create({ data: { userId: req.user.id, content, category, babyId: babyId || null } }));
  } catch (e) { console.error(e); res.status(500).json({ error: 'Failed' }); }
});

router.delete('/:id', async (req, res) => {
  try {
    const n = await prisma.note.findUnique({ where: { id: req.params.id } });
    if (!n || n.userId !== req.user.id) return res.status(403).json({ error: 'Access denied' });
    await prisma.note.delete({ where: { id: req.params.id } });
    res.json({ message: 'Deleted' });
  } catch { res.status(500).json({ error: 'Failed' }); }
});

// Doctor-ready export
router.get('/export/baby/:babyId', async (req, res) => {
  try {
    const { babyId } = req.params;
    const b = await prisma.baby.findUnique({ where: { id: babyId } });
    if (!b || b.ownerId !== req.user.id) return res.status(403).json({ error: 'Access denied' });
    const [notes, sleepLogs, feedLogs, diaperLogs] = await Promise.all([
      prisma.note.findMany({ where: { userId: req.user.id, babyId }, orderBy: { date: 'desc' } }),
      prisma.sleepLog.findMany({ where: { babyId, ownerId: req.user.id }, orderBy: { startTime: 'desc' }, take: 14 }),
      prisma.feedLog.findMany({ where: { babyId, ownerId: req.user.id }, orderBy: { startTime: 'desc' }, take: 20 }),
      prisma.diaperLog.findMany({ where: { babyId, ownerId: req.user.id }, orderBy: { time: 'desc' }, take: 14 }),
    ]);
    res.json({ baby: { name: b.name, dateOfBirth: b.dateOfBirth, weightLbs: b.weightLbs }, exportDate: new Date(), notes, sleepLogs, feedLogs, diaperLogs });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Failed' }); }
});

module.exports = router;
