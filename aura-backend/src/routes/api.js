const router  = require('express').Router();
const mood    = require('../controllers/mood');
const profile = require('../controllers/profile');
const journal = require('../controllers/journal');

// All routes in this file are already behind requireAuth (applied in server.js)

// ── Mood ──────────────────────────────────────────────────────
router.post  ('/mood',        mood.createEntry);
router.get   ('/mood',        mood.getEntries);
router.delete('/mood/:id',    mood.deleteEntry);

// ── Profile ───────────────────────────────────────────────────
router.get  ('/profile',              profile.getProfile);
router.patch('/profile',              profile.updateProfile);
router.patch('/profile/streak/reset', profile.resetStreak);

// ── Journal ───────────────────────────────────────────────────
router.post  ('/journal',      journal.createEntry);
router.get   ('/journal',      journal.getEntries);
router.delete('/journal/:id',  journal.deleteEntry);

module.exports = router;
