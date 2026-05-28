require('dotenv').config();
const express   = require('express');
const helmet    = require('helmet');
const cors      = require('cors');
const rateLimit = require('express-rate-limit');

const app  = express();
const PORT = process.env.PORT || 3001;

// ─── Security headers ─────────────────────────────────────
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

// ─── CORS — open for Capacitor iOS + web ─────────────────
app.use(cors());
app.options('*', cors());

// ─── Body parsing ─────────────────────────────────────────
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));

// ─── Rate limiting ────────────────────────────────────────
app.use('/api/',              rateLimit({ windowMs: 60000, max: 100 }));
app.use('/api/auth/login',    rateLimit({ windowMs: 30000, max: 10 }));
app.use('/api/auth/register', rateLimit({ windowMs: 30000, max: 10 }));

// ─── Health check ─────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({ status: 'ok', app: 'velora', time: new Date().toISOString() });
});

// ─── Routes ───────────────────────────────────────────────
app.use('/api/auth',   require('./src/routes/auth'));
app.use('/api/babies', require('./src/routes/baby'));
app.use('/api/sleep',  require('./src/routes/sleep'));
app.use('/api/feed',   require('./src/routes/feed'));
app.use('/api/diaper', require('./src/routes/diaper'));
app.use('/api/notes',  require('./src/routes/notes'));

// ─── 404 ──────────────────────────────────────────────────
app.use((req, res) => res.status(404).json({ error: 'Not found' }));

// ─── Error handler ────────────────────────────────────────
app.use((err, req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Server error' });
});

// ─── Listen on 0.0.0.0 for Railway ───────────────────────
app.listen(PORT, '0.0.0.0', () => {
  console.log(`✦ Velora API → port ${PORT}`);
});
