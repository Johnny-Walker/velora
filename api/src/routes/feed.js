const router = require('express').Router();
const prisma = require('../lib/prisma');
const auth   = require('../middleware/auth');
const { babyOwner, logOwner } = require('../middleware/ownership');

router.use(auth);

router.get('/baby/:babyId', babyOwner, async (req, res) => {
  try { res.json(await prisma.feedLog.findMany({ where: { babyId: req.params.babyId, ownerId: req.user.id }, orderBy: { startTime: 'desc' }, take: 20 })); }
  catch { res.status(500).json({ error: 'Failed' }); }
});

router.post('/', async (req, res) => {
  try {
    const { babyId, feedType, totalOz, formulaBrand, notes } = req.body;
    const b = await prisma.baby.findUnique({ where: { id: babyId } });
    if (!b || b.ownerId !== req.user.id) return res.status(403).json({ error: 'Access denied' });
    res.status(201).json(await prisma.feedLog.create({ data: { babyId, ownerId: req.user.id, feedType, totalOz: totalOz ? +totalOz : null, formulaBrand: feedType !== 'BREAST' ? formulaBrand : null, startTime: new Date(), notes } }));
  } catch (e) { console.error(e); res.status(500).json({ error: 'Failed' }); }
});

router.delete('/:id', logOwner('feedLog'), async (req, res) => { try { await prisma.feedLog.delete({ where: { id: req.params.id } }); res.json({ message: 'Deleted' }); } catch { res.status(500).json({ error: 'Failed' }); } });

module.exports = router;
