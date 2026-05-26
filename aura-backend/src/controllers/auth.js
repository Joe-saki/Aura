const bcrypt   = require('bcryptjs');
const passport = require('../config/passport');
const { pool } = require('../config/db');
const {
  signAccess,
  createRefreshToken,
  rotateRefreshToken,
  revokeRefreshToken,
  revokeAllForUser,
} = require('../config/tokens');

const SALT_ROUNDS = 12;

// ── Helpers ───────────────────────────────────────────────────
function safeUser(user) {
  const { password_hash, google_id, ...safe } = user; // eslint-disable-line no-unused-vars
  return safe;
}

function setRefreshCookie(res, token) {
  res.cookie('refresh_token', token, {
    httpOnly: true,
    secure:   process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge:   30 * 24 * 60 * 60 * 1000, // 30 days
    path:     '/api/auth/refresh',
  });
}

async function issueTokens(res, userId) {
  const access  = signAccess(userId);
  const refresh = await createRefreshToken(userId);
  setRefreshCookie(res, refresh);
  return access;
}

// ── Register ──────────────────────────────────────────────────
async function register(req, res, next) {
  try {
    const { name, email, password, goal = '' } = req.body;

    if (!name?.trim() || !email?.trim() || !password)
      return res.status(400).json({ error: 'name, email and password are required.' });

    if (password.length < 8)
      return res.status(400).json({ error: 'Password must be at least 8 characters.' });

    const normalEmail = email.toLowerCase().trim();

    // Duplicate check
    const { rows: existing } = await pool.query(
      'SELECT id FROM users WHERE email = $1', [normalEmail]
    );
    if (existing[0])
      return res.status(409).json({ error: 'An account with that email already exists.' });

    const password_hash = await bcrypt.hash(password, SALT_ROUNDS);

    const { rows } = await pool.query(
      `INSERT INTO users (email, name, password_hash)
       VALUES ($1, $2, $3) RETURNING *`,
      [normalEmail, name.trim(), password_hash]
    );
    const user = rows[0];

    // Bootstrap wellness profile
    await pool.query(
      'INSERT INTO profiles (user_id, goal) VALUES ($1, $2)',
      [user.id, goal]
    );

    const access = await issueTokens(res, user.id);
    res.status(201).json({ access, user: safeUser(user) });
  } catch (err) {
    next(err);
  }
}

// ── Login (email + password) ──────────────────────────────────
function login(req, res, next) {
  passport.authenticate('local', { session: false }, async (err, user, info) => {
    if (err)    return next(err);
    if (!user)  return res.status(401).json({ error: info?.message || 'Authentication failed.' });

    try {
      const access = await issueTokens(res, user.id);
      res.json({ access, user: safeUser(user) });
    } catch (e) {
      next(e);
    }
  })(req, res, next);
}

// ── Google OAuth callback ─────────────────────────────────────
async function googleCallback(req, res, next) {
  try {
    if (!req.user) return res.redirect(`${process.env.CLIENT_URL}/auth?error=google_failed`);

    const access  = signAccess(req.user.id);
    const refresh = await createRefreshToken(req.user.id);
    setRefreshCookie(res, refresh);

    // Redirect to frontend with access token in URL hash (SPA picks it up)
    res.redirect(`${process.env.CLIENT_URL}/auth/callback#access=${access}`);
  } catch (err) {
    next(err);
  }
}

// ── Refresh ───────────────────────────────────────────────────
async function refresh(req, res, next) {
  try {
    const token = req.cookies?.refresh_token;
    if (!token) return res.status(401).json({ error: 'No refresh token.' });

    const result = await rotateRefreshToken(token);
    if (!result)  return res.status(401).json({ error: 'Refresh token expired or invalid.' });

    setRefreshCookie(res, result.refresh);
    res.json({ access: result.access });
  } catch (err) {
    next(err);
  }
}

// ── Logout ────────────────────────────────────────────────────
async function logout(req, res, next) {
  try {
    const token = req.cookies?.refresh_token;
    if (token) await revokeRefreshToken(token);

    res.clearCookie('refresh_token', { path: '/api/auth/refresh' });
    res.json({ message: 'Logged out.' });
  } catch (err) {
    next(err);
  }
}

// ── Logout all devices ────────────────────────────────────────
async function logoutAll(req, res, next) {
  try {
    await revokeAllForUser(req.user.id);
    res.clearCookie('refresh_token', { path: '/api/auth/refresh' });
    res.json({ message: 'Logged out from all devices.' });
  } catch (err) {
    next(err);
  }
}

// ── Me ────────────────────────────────────────────────────────
async function me(req, res, next) {
  try {
    const { rows: userRows } = await pool.query(
      'SELECT id, email, name, avatar_url, created_at FROM users WHERE id = $1',
      [req.user.id]
    );
    const { rows: profRows } = await pool.query(
      'SELECT goal, streak FROM profiles WHERE user_id = $1',
      [req.user.id]
    );
    res.json({ ...userRows[0], ...(profRows[0] || {}) });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, googleCallback, refresh, logout, logoutAll, me };
