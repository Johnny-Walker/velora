const prisma = require('../lib/prisma');

const babyOwner = async (req, res, next) => {
  const id = req.params.babyId || req.params.id;
  if (!id) return next();
  try {
    const b = await prisma.baby.findUnique({ where: { id }, select: { id: true, ownerId: true } });
    if (!b) return res.status(404).json({ error: 'Not found' });
    if (b.ownerId !== req.user.id) return res.status(403).json({ error: 'Access denied' });
    req.baby = b; next();
  } catch { res.status(500).json({ error: 'Server error' }); }
};

const logOwner = (model) => async (req, res, next) => {
  try {
    const r = await prisma[model].findUnique({ where: { id: req.params.id }, select: { id: true, ownerId: true } });
    if (!r) return res.status(404).json({ error: 'Not found' });
    if (r.ownerId !== req.user.id) return res.status(403).json({ error: 'Access denied' });
    next();
  } catch { res.status(500).json({ error: 'Server error' }); }
};

module.exports = { babyOwner, logOwner };
