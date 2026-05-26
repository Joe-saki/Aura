const { verifyAccess } = require('../config/tokens');
const { pool }         = require('../config/db');

/**
 * requireAuth — verifies JWT access token from Authorization header.
 * Attaches req.user = { id, email, name } on success.
 */
async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const [scheme, token] = header.split(' ');

    if (scheme !== 'Bearer' || !token) {
      return res.status(401).json({ error: 'Missing or malformed Authorization header.' });
    }

    let payload;
    try {
      payload = verifyAccess(token);
    } catch (e) {
      const msg = e.name === 'TokenExpiredError'
        ? 'Access token expired.'
        : 'Invalid access token.';
      return res.status(401).json({ error: msg, code: e.name });
    }

    const { rows } = await pool.query(
      'SELECT id, email, name, avatar_url FROM users WHERE id = $1',
      [payload.sub]
    );

    if (!rows[0]) {
      return res.status(401).json({ error: 'User no longer exists.' });
    }

    req.user = rows[0];
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = { requireAuth };
