const passport        = require('passport');
const LocalStrategy   = require('passport-local').Strategy;
const GoogleStrategy  = require('passport-google-oauth20').Strategy;
const bcrypt          = require('bcryptjs');
const { pool }        = require('./db');

// ── Local (email + password) ──────────────────────────────────
passport.use(new LocalStrategy(
  { usernameField: 'email', passwordField: 'password' },
  async (email, password, done) => {
    try {
      const { rows } = await pool.query(
        'SELECT * FROM users WHERE email = $1',
        [email.toLowerCase().trim()]
      );
      const user = rows[0];
      if (!user) return done(null, false, { message: 'No account found with that email.' });
      if (!user.password_hash) return done(null, false, { message: 'This account uses Google sign-in. Please use Google.' });

      const match = await bcrypt.compare(password, user.password_hash);
      if (!match) return done(null, false, { message: 'Incorrect password.' });

      return done(null, user);
    } catch (err) {
      return done(err);
    }
  }
));

// ── Google OAuth ──────────────────────────────────────────────
passport.use(new GoogleStrategy(
  {
    clientID:     process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL:  process.env.GOOGLE_CALLBACK_URL || '/api/auth/google/callback',
  },
  async (_accessToken, _refreshToken, profile, done) => {
    try {
      const email    = profile.emails?.[0]?.value;
      const name     = profile.displayName || profile.name?.givenName || 'User';
      const avatar   = profile.photos?.[0]?.value;
      const googleId = profile.id;

      if (!email) return done(null, false, { message: 'No email from Google account.' });

      // Check if user already exists (by google_id or email)
      let { rows } = await pool.query(
        'SELECT * FROM users WHERE google_id = $1 OR email = $2',
        [googleId, email.toLowerCase()]
      );

      let user = rows[0];

      if (user) {
        // Merge google_id if they previously signed up with email
        if (!user.google_id) {
          await pool.query(
            'UPDATE users SET google_id = $1, avatar_url = $2, updated_at = NOW() WHERE id = $3',
            [googleId, avatar, user.id]
          );
          user.google_id  = googleId;
          user.avatar_url = avatar;
        }
      } else {
        // Create new user
        const result = await pool.query(
          `INSERT INTO users (email, google_id, name, avatar_url)
           VALUES ($1, $2, $3, $4) RETURNING *`,
          [email.toLowerCase(), googleId, name, avatar]
        );
        user = result.rows[0];
        // Bootstrap profile
        await pool.query(
          'INSERT INTO profiles (user_id, goal) VALUES ($1, $2)',
          [user.id, '']
        );
      }

      return done(null, user);
    } catch (err) {
      return done(err);
    }
  }
));

passport.serializeUser((user, done) => done(null, user.id));
passport.deserializeUser(async (id, done) => {
  try {
    const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
    done(null, rows[0] || null);
  } catch (err) {
    done(err);
  }
});

module.exports = passport;
