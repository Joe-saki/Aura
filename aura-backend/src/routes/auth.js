const router   = require('express').Router();
const passport = require('../config/passport');
const ctrl     = require('../controllers/auth');
const { requireAuth } = require('../middleware/auth');

// Email + password
router.post('/register', ctrl.register);
router.post('/login',    ctrl.login);

// Token management
router.post('/refresh',      ctrl.refresh);          // uses httpOnly cookie
router.post('/logout',       ctrl.logout);
router.post('/logout-all',   requireAuth, ctrl.logoutAll);

// Me
router.get('/me', requireAuth, ctrl.me);

// Google OAuth  ─────────────────────────────────────────
router.get('/google',
  passport.authenticate('google', { scope: ['profile', 'email'], session: false })
);

router.get('/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: `${process.env.CLIENT_URL}/auth?error=google_failed` }),
  ctrl.googleCallback
);

module.exports = router;
