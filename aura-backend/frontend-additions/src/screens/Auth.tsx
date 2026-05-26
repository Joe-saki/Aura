// src/screens/Auth.tsx
import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { auth as authApi } from '../lib/api'

const goals = [
  { id: 'anxiety',    label: 'Reduce Anxiety',  emoji: '🌊' },
  { id: 'sleep',      label: 'Improve Sleep',   emoji: '🌙' },
  { id: 'mood',       label: 'Boost My Mood',   emoji: '☀️' },
  { id: 'stress',     label: 'Manage Stress',   emoji: '🧘' },
  { id: 'confidence', label: 'Build Confidence',emoji: '💪' },
  { id: 'mindful',    label: 'Be More Present', emoji: '🌿' },
]

type Mode = 'login' | 'register'

export default function AuthScreen() {
  const { login, register } = useAuth()
  const [mode, setMode]     = useState<Mode>('login')
  const [step, setStep]     = useState(1)      // register multi-step
  const [error, setError]   = useState('')
  const [busy, setBusy]     = useState(false)

  // Fields
  const [name,     setName]     = useState('')
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [goal,     setGoal]     = useState('')

  const resetForm = () => { setName(''); setEmail(''); setPassword(''); setGoal(''); setStep(1); setError('') }

  const handleLogin = async () => {
    if (!email || !password) return setError('Please fill in all fields.')
    setBusy(true); setError('')
    try { await login(email, password) }
    catch (e: unknown) { setError(e instanceof Error ? e.message : 'Login failed.') }
    finally { setBusy(false) }
  }

  const handleRegister = async () => {
    if (!name || !email || !password || !goal) return setError('Please complete all steps.')
    if (password.length < 8) return setError('Password must be at least 8 characters.')
    setBusy(true); setError('')
    try { await register(name, email, password, goal) }
    catch (e: unknown) { setError(e instanceof Error ? e.message : 'Registration failed.') }
    finally { setBusy(false) }
  }

  const S: React.CSSProperties = {
    minHeight: '100vh', display: 'flex', flexDirection: 'column',
    justifyContent: 'center', padding: '40px 28px',
    background: 'var(--bg)', maxWidth: 430, margin: '0 auto', overflow: 'hidden', position: 'relative',
  }

  return (
    <div style={S}>
      {/* Ambient blobs */}
      <div style={{ position:'absolute', top:-100, right:-80, width:280, height:280, borderRadius:'50%', background:'radial-gradient(circle, rgba(77,124,254,0.1) 0%, transparent 70%)', pointerEvents:'none' }} />

      {/* Logo */}
      <div className="fade-up" style={{ display:'flex', justifyContent:'center', marginBottom:32 }}>
        <div style={{ width:72, height:72, borderRadius:'50%', background:'linear-gradient(135deg,#4d7cfe,#818cf8,#38bdf8)', boxShadow:'0 0 40px rgba(77,124,254,0.4)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:30 }}>✦</div>
      </div>

      {/* Tab switcher */}
      <div className="fade-up-1" style={{ display:'flex', background:'var(--surface)', borderRadius:12, padding:4, marginBottom:28, gap:4 }}>
        {(['login','register'] as Mode[]).map(m => (
          <button key={m} onClick={() => { setMode(m); setStep(1); setError('') }}
            style={{ flex:1, padding:'10px 0', borderRadius:9, border:'none', cursor:'pointer',
              background: mode === m ? 'var(--blue)' : 'transparent',
              color: mode === m ? '#fff' : 'var(--muted)',
              fontFamily:'var(--font-body)', fontSize:13, fontWeight:700, transition:'all 0.2s',
              boxShadow: mode === m ? '0 2px 10px rgba(77,124,254,0.3)' : 'none',
            }}>
            {m === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        ))}
      </div>

      {/* ─── LOGIN ──────────────────────────────── */}
      {mode === 'login' && (
        <div className="fade-up-2">
          <h2 style={{ fontSize:24, fontWeight:800, marginBottom:6, letterSpacing:'-0.4px' }}>Welcome back</h2>
          <p style={{ color:'var(--muted)', fontSize:13, marginBottom:24 }}>Sign in to continue your wellness journey.</p>

          <label style={{ fontSize:12, color:'var(--muted)', fontWeight:500, display:'block', marginBottom:6 }}>Email</label>
          <input type="email" placeholder="you@example.com" value={email}
            onChange={e => setEmail(e.target.value)} style={{ marginBottom:14 }} autoFocus />

          <label style={{ fontSize:12, color:'var(--muted)', fontWeight:500, display:'block', marginBottom:6 }}>Password</label>
          <input type="password" placeholder="••••••••" value={password}
            onChange={e => setPassword(e.target.value)} style={{ marginBottom:22 }}
            onKeyDown={e => e.key === 'Enter' && handleLogin()} />

          {error && <p style={{ color:'#f87171', fontSize:13, marginBottom:14, textAlign:'center' }}>{error}</p>}

          <button className="btn btn-primary" onClick={handleLogin} disabled={busy} style={{ marginBottom:12, opacity: busy ? 0.6 : 1 }}>
            {busy ? 'Signing in…' : 'Sign In →'}
          </button>

          <div style={{ display:'flex', alignItems:'center', gap:10, margin:'16px 0' }}>
            <div style={{ flex:1, height:1, background:'var(--border2)' }} />
            <span style={{ fontSize:12, color:'var(--muted2)' }}>or</span>
            <div style={{ flex:1, height:1, background:'var(--border2)' }} />
          </div>

          <a href={authApi.googleUrl()} className="btn btn-ghost" style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:10, textDecoration:'none', marginBottom:0 }}>
            <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#4285F4" d="M44.5 20H24v8.5h11.8C34.7 33.9 30.1 37 24 37c-7.2 0-13-5.8-13-13s5.8-13 13-13c3.1 0 5.9 1.1 8.1 2.9l6.4-6.4C34.6 4.1 29.6 2 24 2 11.8 2 2 11.8 2 24s9.8 22 22 22c11 0 21-8 21-22 0-1.3-.2-2.7-.5-4z"/></svg>
            Continue with Google
          </a>
        </div>
      )}

      {/* ─── REGISTER ───────────────────────────── */}
      {mode === 'register' && (
        <div className="fade-up-2">
          {/* Progress */}
          <div style={{ display:'flex', gap:4, marginBottom:24 }}>
            {[1,2,3].map(n => (
              <div key={n} style={{ flex:1, height:2, borderRadius:2, background: n <= step ? 'var(--blue)' : 'var(--surface3)', transition:'background 0.3s', boxShadow: n <= step ? '0 0 6px rgba(77,124,254,0.5)' : 'none' }} />
            ))}
          </div>

          {step === 1 && (
            <>
              <h2 style={{ fontSize:22, fontWeight:800, marginBottom:6 }}>What's your name?</h2>
              <p style={{ color:'var(--muted)', fontSize:13, marginBottom:22 }}>Aura will personalise your experience.</p>
              <input type="text" placeholder="e.g. Kwame" value={name}
                onChange={e => setName(e.target.value)} autoFocus
                onKeyDown={e => e.key === 'Enter' && name.trim() && setStep(2)} style={{ marginBottom:20 }} />
              <button className="btn btn-primary" disabled={!name.trim()} onClick={() => setStep(2)} style={{ opacity: name.trim() ? 1 : 0.35 }}>
                Continue →
              </button>
            </>
          )}

          {step === 2 && (
            <>
              <h2 style={{ fontSize:22, fontWeight:800, marginBottom:6 }}>Your main goal?</h2>
              <p style={{ color:'var(--muted)', fontSize:13, marginBottom:20 }}>This shapes your daily plan.</p>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:9, marginBottom:20 }}>
                {goals.map(g => (
                  <button key={g.id} onClick={() => setGoal(g.label)} style={{
                    padding:'13px 10px', borderRadius:12,
                    border:`1.5px solid ${goal === g.label ? 'var(--blue)' : 'var(--border2)'}`,
                    background: goal === g.label ? 'var(--blue-dim)' : 'var(--surface)',
                    color: goal === g.label ? 'var(--white)' : 'var(--muted)',
                    cursor:'pointer', display:'flex', flexDirection:'column', alignItems:'center', gap:6,
                    fontSize:11, fontWeight:600, transition:'all 0.2s', fontFamily:'var(--font-body)',
                  }}>
                    <span style={{ fontSize:22 }}>{g.emoji}</span>{g.label}
                  </button>
                ))}
              </div>
              <div style={{ display:'flex', gap:8 }}>
                <button className="btn btn-ghost" onClick={() => setStep(1)} style={{ flex:'0 0 80px', padding:'13px 0' }}>← Back</button>
                <button className="btn btn-primary" disabled={!goal} onClick={() => setStep(3)} style={{ flex:1, opacity: goal ? 1 : 0.35 }}>Continue →</button>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <h2 style={{ fontSize:22, fontWeight:800, marginBottom:6 }}>Create password</h2>
              <p style={{ color:'var(--muted)', fontSize:13, marginBottom:20 }}>Hi {name} 👋 Almost done!</p>

              <label style={{ fontSize:12, color:'var(--muted)', display:'block', marginBottom:6 }}>Email</label>
              <input type="email" placeholder="you@example.com" value={email}
                onChange={e => setEmail(e.target.value)} style={{ marginBottom:14 }} autoFocus />

              <label style={{ fontSize:12, color:'var(--muted)', display:'block', marginBottom:6 }}>Password <span style={{ color:'var(--muted2)' }}>(min. 8 chars)</span></label>
              <input type="password" placeholder="••••••••" value={password}
                onChange={e => setPassword(e.target.value)} style={{ marginBottom:22 }}
                onKeyDown={e => e.key === 'Enter' && handleRegister()} />

              {error && <p style={{ color:'#f87171', fontSize:13, marginBottom:14, textAlign:'center' }}>{error}</p>}

              <div style={{ display:'flex', gap:8, marginBottom:16 }}>
                <button className="btn btn-ghost" onClick={() => setStep(2)} style={{ flex:'0 0 80px', padding:'13px 0' }}>← Back</button>
                <button className="btn btn-primary" disabled={busy || !email || !password} onClick={handleRegister}
                  style={{ flex:1, opacity: busy || !email || !password ? 0.4 : 1 }}>
                  {busy ? 'Creating…' : 'Start Journey ✦'}
                </button>
              </div>

              <div style={{ display:'flex', alignItems:'center', gap:10, margin:'4px 0 12px' }}>
                <div style={{ flex:1, height:1, background:'var(--border2)' }} />
                <span style={{ fontSize:12, color:'var(--muted2)' }}>or</span>
                <div style={{ flex:1, height:1, background:'var(--border2)' }} />
              </div>

              <a href={authApi.googleUrl()} className="btn btn-ghost" style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:10, textDecoration:'none' }}>
                <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#4285F4" d="M44.5 20H24v8.5h11.8C34.7 33.9 30.1 37 24 37c-7.2 0-13-5.8-13-13s5.8-13 13-13c3.1 0 5.9 1.1 8.1 2.9l6.4-6.4C34.6 4.1 29.6 2 24 2 11.8 2 2 11.8 2 24s9.8 22 22 22c11 0 21-8 21-22 0-1.3-.2-2.7-.5-4z"/></svg>
                Sign up with Google instead
              </a>
            </>
          )}
        </div>
      )}

      <p style={{ textAlign:'center', fontSize:11, color:'var(--muted2)', marginTop:24, lineHeight:1.6 }}>
        By continuing you agree to our terms of service.<br />
        Free forever · No account limits
      </p>
    </div>
  )
}
