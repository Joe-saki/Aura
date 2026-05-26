# Aura — Authentication & Backend Setup

## Architecture

```
aura-app/          ← existing Vite/React frontend
aura-backend/      ← new Node/Express/PostgreSQL backend
```

**Auth flow:**
- Email+password → JWT access token (15 min) + httpOnly refresh cookie (30 days)
- Google OAuth → same tokens issued after callback
- Silent refresh on every app load (transparent to user)
- Refresh token rotation on each use (security best practice)

---

## 1. PostgreSQL Database

```bash
# Create the database
createdb aura_db

# Run the schema
psql aura_db -f aura-backend/src/config/schema.sql
```

Tables created: `users`, `profiles`, `mood_entries`, `journal_entries`, `refresh_tokens`

---

## 2. Backend Setup

```bash
cd aura-backend
cp .env.example .env       # fill in your values (see below)
npm install
npm run dev                # starts on http://localhost:4000
```

### Required .env values

| Variable | Description |
|---|---|
| `DATABASE_URL` | `postgres://USER:PASS@localhost:5432/aura_db` |
| `JWT_ACCESS_SECRET` | 64-char random hex (see below) |
| `JWT_REFRESH_SECRET` | different 64-char random hex |
| `GOOGLE_CLIENT_ID` | from Google Cloud Console |
| `GOOGLE_CLIENT_SECRET` | from Google Cloud Console |
| `CLIENT_URL` | `http://localhost:5173` (dev) |

**Generate JWT secrets:**
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### Google OAuth setup
1. Go to [console.cloud.google.com/apis/credentials](https://console.cloud.google.com/apis/credentials)
2. Create OAuth 2.0 Client ID → Web application
3. Add authorised redirect URI: `http://localhost:4000/api/auth/google/callback`
4. Copy Client ID & Secret to `.env`

---

## 3. Frontend Setup

```bash
cd aura-app
echo "VITE_API_URL=http://localhost:4000" > .env
```

### Copy the new files into aura-app/src/

```bash
# From the repo root:
cp aura-backend/frontend-additions/src/lib/api.ts         aura-app/src/lib/api.ts
cp aura-backend/frontend-additions/src/contexts/AuthContext.tsx  aura-app/src/contexts/AuthContext.tsx
cp aura-backend/frontend-additions/src/screens/Auth.tsx   aura-app/src/screens/Auth.tsx
cp aura-backend/frontend-additions/src/App.tsx            aura-app/src/App.tsx   # replaces existing
```

Create the missing directories first:
```bash
mkdir -p aura-app/src/lib aura-app/src/contexts
```

Then start the frontend:
```bash
cd aura-app && npm run dev
```

---

## API Reference

All `/api/*` routes (except `/api/auth/*`) require:
```
Authorization: Bearer <access_token>
```

### Auth
| Method | Path | Body | Description |
|---|---|---|---|
| POST | `/api/auth/register` | `{name, email, password, goal?}` | Create account |
| POST | `/api/auth/login` | `{email, password}` | Sign in |
| POST | `/api/auth/refresh` | — (uses cookie) | Get new access token |
| POST | `/api/auth/logout` | — | Revoke refresh token |
| GET  | `/api/auth/me` | — | Current user + profile |
| GET  | `/api/auth/google` | — | Start Google OAuth |
| GET  | `/api/auth/google/callback` | — | OAuth redirect |

### Mood
| Method | Path | Description |
|---|---|---|
| POST   | `/api/mood` | Log mood `{score: 1-5, note?: string}` |
| GET    | `/api/mood?limit=30` | Get entries |
| DELETE | `/api/mood/:id` | Delete entry |

### Profile
| Method | Path | Description |
|---|---|---|
| GET   | `/api/profile` | Get full profile |
| PATCH | `/api/profile` | Update `{name?, goal?}` |

### Journal
| Method | Path | Description |
|---|---|---|
| POST   | `/api/journal` | Save entry `{content, prompt?}` |
| GET    | `/api/journal?page=1&limit=20` | Paginated entries |
| DELETE | `/api/journal/:id` | Delete entry |

---

## Production Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Use a managed PostgreSQL service (Railway, Supabase, Neon, RDS)
- [ ] Set `DATABASE_URL` with `?sslmode=require`
- [ ] Update `CLIENT_URL` and `GOOGLE_CALLBACK_URL` to your production domains
- [ ] Put backend behind HTTPS (Nginx / Caddy / Railway automatic SSL)
- [ ] Set `secure: true` on cookies (already done when `NODE_ENV=production`)
- [ ] Add rate limiting (`express-rate-limit`) on auth routes
