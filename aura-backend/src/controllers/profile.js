const { pool } = require('../config/db');

// GET /api/profile
async function getProfile(req, res, next) {
  try {
    const { rows } = await pool.query(
      `SELECT u.id, u.email, u.name, u.avatar_url, u.created_at,
              p.goal, p.streak
       FROM users u
       LEFT JOIN profiles p ON p.user_id = u.id
       WHERE u.id = $1`,
      [req.user.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Profile not found.' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
}

// PATCH /api/profile
async function updateProfile(req, res, next) {
  try {
    const { name, goal } = req.body;
    const updates = [];
    const values  = [];
    let i = 1;

    if (name !== undefined) { updates.push(`name = $${i++}`);  values.push(name.trim()); }

    if (updates.length) {
      values.push(req.user.id);
      await pool.query(
        `UPDATE users SET ${updates.join(', ')}, updated_at = NOW() WHERE id = $${i}`,
        values
      );
    }

    if (goal !== undefined) {
      await pool.query(
        'UPDATE profiles SET goal = $1, updated_at = NOW() WHERE user_id = $2',
        [goal, req.user.id]
      );
    }

    // Return refreshed profile
    const { rows } = await pool.query(
      `SELECT u.id, u.email, u.name, u.avatar_url, p.goal, p.streak
       FROM users u LEFT JOIN profiles p ON p.user_id = u.id
       WHERE u.id = $1`,
      [req.user.id]
    );

    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
}

// PATCH /api/profile/streak/reset
async function resetStreak(req, res, next) {
  try {
    await pool.query(
      'UPDATE profiles SET streak = 0, updated_at = NOW() WHERE user_id = $1',
      [req.user.id]
    );
    res.json({ streak: 0 });
  } catch (err) {
    next(err);
  }
}

module.exports = { getProfile, updateProfile, resetStreak };
