const { pool } = require('../config/db');

// POST /api/journal
async function createEntry(req, res, next) {
  try {
    const { content, prompt } = req.body;
    if (!content?.trim())
      return res.status(400).json({ error: 'content is required.' });

    const { rows } = await pool.query(
      `INSERT INTO journal_entries (user_id, content, prompt)
       VALUES ($1, $2, $3) RETURNING id, content, prompt, word_count, created_at`,
      [req.user.id, content.trim(), prompt || null]
    );

    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
}

// GET /api/journal?page=1&limit=20
async function getEntries(req, res, next) {
  try {
    const limit  = Math.min(parseInt(req.query.limit) || 20, 50);
    const offset = (Math.max(parseInt(req.query.page) || 1, 1) - 1) * limit;

    const { rows } = await pool.query(
      `SELECT id, content, prompt, word_count, created_at
       FROM journal_entries
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT $2 OFFSET $3`,
      [req.user.id, limit, offset]
    );

    const { rows: countRows } = await pool.query(
      'SELECT COUNT(*)::int AS total FROM journal_entries WHERE user_id = $1',
      [req.user.id]
    );

    res.json({ entries: rows, total: countRows[0].total, limit, offset });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/journal/:id
async function deleteEntry(req, res, next) {
  try {
    const { rowCount } = await pool.query(
      'DELETE FROM journal_entries WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );
    if (!rowCount) return res.status(404).json({ error: 'Entry not found.' });
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
}

module.exports = { createEntry, getEntries, deleteEntry };
