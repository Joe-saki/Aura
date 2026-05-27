import { useState } from 'react'

const goals = [
  { id: 'anxiety',    label: 'Reduce Anxiety',    emoji: '🌊' },
  { id: 'sleep',      label: 'Improve Sleep',      emoji: '🌙' },
  { id: 'mood',       label: 'Boost My Mood',      emoji: '☀️' },
  { id: 'stress',     label: 'Manage Stress',      emoji: '🧘' },
  { id: 'confidence', label: 'Build Confidence',   emoji: '💪' },
  { id: 'mindful',    label: 'Be More Present',    emoji: '🌿' },
]

export default function Onboarding({ onComplete }: { onComplete: (name: string, goal: string) => void }) {
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [goal, setGoal] = useState('')

  // Full-screen centering wrapper — always fills viewport regardless of shell width
  const outerStyle: React.CSSProperties = {
    minHeight: '100vh',
    width: '100vw',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'var(--bg)',
    position: 'fixed',
    inset: 0,
    zIndex: 999,
  }

  // Card that stays narrow and centered
  const cardStyle: React.CSSProperties = {
    width: '100%',
    maxWidth: 480,
    padding: '40px 36px',
    position: 'relative',
    overflow: 'hidden',
  }

  return (
    <div style={outerStyle}>
      {/* Ambient blobs */}
      <div style={{ position:'fixed', top:'-10vh', right:'-10vw', width:'40vw', height:'40vw', maxWidth:400, maxHeight:400, borderRadius:'50%', background:'radial-gradient(circle, rgba(77,124,254,0.1) 0%, transparent 70%)', pointerEvents:'none', zIndex:0 }} />
      <div style={{ position:'fixed', bottom:'-8vh', left:'-8vw', width:'30vw', height:'30vw', maxWidth:300, maxHeight:300, borderRadius:'50%', background:'radial-gradient(circle, rgba(129,140,248,0.08) 0%, transparent 70%)', pointerEvents:'none', zIndex:0 }} />

      <div style={{ ...cardStyle, zIndex:1 }}>
        {step === 0 && (
          <div>
            <div className="fade-up" style={{ display:'flex', justifyContent:'center', marginBottom:36 }}>
              <div style={{ width:88, height:88, borderRadius:'50%', background:'linear-gradient(135deg, #4d7cfe 0%, #818cf8 60%, #38bdf8 100%)', boxShadow:'0 0 40px rgba(77,124,254,0.45), 0 0 80px rgba(77,124,254,0.15)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:36 }}>
                ✦
              </div>
            </div>
            <div className="fade-up-1" style={{ textAlign:'center', marginBottom:10 }}>
              <span className="badge badge-blue">AI Wellness Companion</span>
            </div>
            <h1 className="fade-up-2" style={{ fontSize:34, fontWeight:800, textAlign:'center', lineHeight:1.15, letterSpacing:'-0.8px', marginBottom:14 }}>
              Feel better,<br />every single day
            </h1>
            <p className="fade-up-3" style={{ color:'var(--muted)', textAlign:'center', lineHeight:1.75, marginBottom:48, fontSize:14 }}>
              Aura learns how you feel, guides you through evidence-based exercises, and celebrates every step forward.
            </p>
            <div className="fade-up-4" style={{ display:'flex', flexDirection:'column', gap:10 }}>
              <button className="btn btn-primary" onClick={() => setStep(1)}>Get Started →</button>
              <div style={{ textAlign:'center', fontSize:11, color:'var(--muted2)', marginTop:4 }}>Free forever · No account needed</div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div>
            <div style={{ marginBottom:32 }}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:8 }}>
                <span style={{ fontSize:11, color:'var(--muted)', letterSpacing:1 }}>Step 1 of 2</span>
                <span style={{ fontSize:11, color:'var(--blue)' }}>50%</span>
              </div>
              <div style={{ height:2, background:'var(--surface3)', borderRadius:2 }}>
                <div style={{ height:'100%', width:'50%', background:'var(--blue)', borderRadius:2, boxShadow:'0 0 8px rgba(77,124,254,0.6)' }} />
              </div>
            </div>

            <h2 className="fade-up" style={{ fontSize:26, fontWeight:800, letterSpacing:'-0.5px', marginBottom:8 }}>What's your name?</h2>
            <p className="fade-up-1" style={{ color:'var(--muted)', fontSize:13, marginBottom:28, lineHeight:1.6 }}>Aura will use this to personalise your experience.</p>
            <input
              className="fade-up-2"
              type="text" placeholder="e.g. Kwame"
              value={name} onChange={e => setName(e.target.value)}
              style={{ marginBottom:24, fontSize:16 }}
              autoFocus
              onKeyDown={e => e.key === 'Enter' && name.trim() && setStep(2)}
            />
            <button className="btn btn-primary fade-up-3" disabled={!name.trim()} onClick={() => setStep(2)} style={{ opacity: name.trim() ? 1 : 0.35 }}>
              Continue →
            </button>
          </div>
        )}

        {step === 2 && (
          <div>
            <div style={{ marginBottom:28 }}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:8 }}>
                <span style={{ fontSize:11, color:'var(--muted)', letterSpacing:1 }}>Step 2 of 2</span>
                <span style={{ fontSize:11, color:'var(--blue)' }}>100%</span>
              </div>
              <div style={{ height:2, background:'var(--surface3)', borderRadius:2 }}>
                <div style={{ height:'100%', width:'100%', background:'var(--blue)', borderRadius:2, boxShadow:'0 0 8px rgba(77,124,254,0.6)' }} />
              </div>
            </div>

            <h2 className="fade-up" style={{ fontSize:26, fontWeight:800, letterSpacing:'-0.5px', marginBottom:6 }}>Your main goal?</h2>
            <p className="fade-up-1" style={{ color:'var(--muted)', fontSize:13, marginBottom:24 }}>Aura tailors your daily wellness plan around this.</p>

            <div className="fade-up-2" style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:9, marginBottom:24 }}>
              {goals.map(g => (
                <button key={g.id} onClick={() => setGoal(g.label)} style={{
                  padding:'14px 10px', borderRadius:12,
                  border:`1.5px solid ${goal === g.label ? 'var(--blue)' : 'var(--border2)'}`,
                  background: goal === g.label ? 'var(--blue-dim)' : 'var(--surface)',
                  color: goal === g.label ? 'var(--white)' : 'var(--muted)',
                  cursor:'pointer', display:'flex', flexDirection:'column', alignItems:'center', gap:7,
                  fontSize:12, fontWeight:600, transition:'all 0.2s',
                  fontFamily:'var(--font-body)',
                }}>
                  <span style={{ fontSize:24 }}>{g.emoji}</span>
                  {g.label}
                </button>
              ))}
            </div>
            <button className="btn btn-primary fade-up-3" disabled={!goal} onClick={() => onComplete(name.trim(), goal)} style={{ opacity: goal ? 1 : 0.35 }}>
              Start My Journey ✦
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
