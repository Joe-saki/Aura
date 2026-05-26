const jwt    = require('jsonwebtoken');
const crypto = require('crypto');
const { pool } = require('../config/db');

const ACCESS_SECRET  = process.env.JWT_ACCESS_SECRET  || 'change-me-access';
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'change-me-refresh';

const ACCESS_TTL  = '15m';
const REFRESH_TTL = '30d';
const REFRESH_TTL_MS = 30 * 24 * 60 * 60 * 1000;

function signAccess(userId) {
  return jwt.sign({ sub: userId }, ACCESS_SECRET, { expiresIn: ACCESS_TTL });
}

function verifyAccess(token) {
  return jwt.verify(token, ACCESS_SECRET);
}

async function createRefreshToken(userId) {
  const token     = crypto.randomBytes(48).toString('hex');
  const expiresAt = new Date(Date.now() + REFRESH_TTL_MS);

  await pool.query(
    'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES ($1, $2, $3)',
    [userId, token, expiresAt]
  );

  return token;
}

async function rotateRefreshToken(oldToken) {
  const { rows } = await pool.query(
    'SELECT * FROM refresh_tokens WHERE token = $1 AND expires_at > NOW()',
    [oldToken]
  );
  if (!rows[0]) return null;

  await pool.query('DELETE FROM refresh_tokens WHERE token = $1', [oldToken]);

  const newToken  = await createRefreshToken(rows[0].user_id);
  const access    = signAccess(rows[0].user_id);
  return { access, refresh: newToken, userId: rows[0].user_id };
}

async function revokeRefreshToken(token) {
  await pool.query('DELETE FROM refresh_tokens WHERE token = $1', [token]);
}

async function revokeAllForUser(userId) {
  await pool.query('DELETE FROM refresh_tokens WHERE user_id = $1', [userId]);
}

// Purge expired tokens (call periodically)
async function purgeExpired() {
  await pool.query('DELETE FROM refresh_tokens WHERE expires_at <= NOW()');
}

module.exports = {
  signAccess,
  verifyAccess,
  createRefreshToken,
  rotateRefreshToken,
  revokeRefreshToken,
  revokeAllForUser,
  purgeExpired,
};
