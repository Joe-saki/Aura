require('dotenv').config();

const express      = require('express');
const cors         = require('cors');
const cookieParser = require('cookie-parser');
const passport     = require('./src/config/passport');
const { requireAuth } = require('./src/middleware/auth');
const { purgeExpired } = require('./src/config/tokens');

const app = express();

// ── Middleware ────────────────────────────────────────────────
app.use(cors({
  origin:      process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(passport.initialize());

// ── Routes ────────────────────────────────────────────────────
app.use('/api/auth', require('./src/routes/auth'));
app.use('/api',      requireAuth, require('./src/routes/api'));

// ── Health check ──────────────────────────────────────────────
app.get('/health', (_req, res) => res.json({ status: 'ok', ts: new Date().toISOString() }));

// ── Global error handler ──────────────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err);
  const status = err.status || err.statusCode || 500;
  res.status(status).json({
    error: process.env.NODE_ENV === 'production'
      ? 'Something went wrong.'
      : err.message,
  });
});

// ── Scheduled cleanup ─────────────────────────────────────────
// Purge expired refresh tokens every 6 hours
setInterval(purgeExpired, 6 * 60 * 60 * 1000);

// ── Start ─────────────────────────────────────────────────────
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`\n🚀  Aura backend running at http://localhost:${PORT}`);
  console.log(`    NODE_ENV: ${process.env.NODE_ENV || 'development'}\n`);
});

module.exports = app; // for testing
