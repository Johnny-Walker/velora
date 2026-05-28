const router = require('express').Router();
const prisma = require('../lib/prisma');
const auth   = require('../middleware/auth');
const { babyOwner, logOwner } = require('../middleware/ownership');

router.use(auth);

router.get('/baby/:babyId', babyOwner, async (req, res) => {
  try { res.json(await prisma.diaperLog.findMany({ where: { babyId: req.params.babyId, ownerId: req.user.id }, orderBy: { time: 'desc' }, take: 20 })); }
  catch { res.status(500).json({ error: 'Failed' }); }
});

router.post('/', async (req, res) => {
  try {
    const { babyId, type, notes } = req.body;
    const b = await prisma.baby.findUnique({ where: { id: babyId } });
    if (!b || b.ownerId !== req.user.id) return res.status(403).json({ error: 'Access denied' });
    res.status(201).json(await prisma.diaperLog.create({ data: { babyId, ownerId: req.user.id, type, time: new Date(), notes } }));
  } catch (e) { console.error(e); res.status(500).json({ error: 'Failed' }); }
});

router.delete('/:id', logOwner('diaperLog'), async (req, res) => { try { await prisma.diaperLog.delete({ where: { id: req.params.id } }); res.json({ message: 'Deleted' }); } catch { res.status(500).json({ error: 'Failed' }); } });

module.exports = router;
