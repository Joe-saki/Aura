const { pool } = require('../config/db');

// POST /api/mood
async function createEntry(req, res, next) {
  try {
    const { score, note = '' } = req.body;

    if (!score || score < 1 || score > 5)
      return res.status(400).json({ error: 'score must be between 1 and 5.' });

    const { rows } = await pool.query(
      `INSERT INTO mood_entries (user_id, score, note)
       VALUES ($1, $2, $3) RETURNING *`,
      [req.user.id, Math.round(score), note]
    );

    // Increment streak in profile
    await pool.query(
      'UPDATE profiles SET streak = streak + 1, updated_at = NOW() WHERE user_id = $1',
      [req.user.id]
    );

    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
}

// GET /api/mood?limit=7
async function getEntries(req, res, next) {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 30, 100);

    const { rows } = await pool.query(
      `SELECT id, score, note,
              to_char(logged_at, 'Dy DD Mon') AS date,
              logged_at, created_at
       FROM mood_entries
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT $2`,
      [req.user.id, limit]
    );

    res.json(rows);
  } catch (err) {
    next(err);
  }
}

// DELETE /api/mood/:id
async function deleteEntry(req, res, next) {
  try {
    const { rowCount } = await pool.query(
      'DELETE FROM mood_entries WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );

    if (!rowCount) return res.status(404).json({ error: 'Entry not found.' });
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
}

module.exports = { createEntry, getEntries, deleteEntry };
