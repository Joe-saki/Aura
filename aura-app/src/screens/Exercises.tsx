import { useState } from 'react'
import type { Screen } from '../App'

const exercises = [
  {
    id: 'box', icon: '🌬️', title: 'Box Breathing', duration: '4 min',
    desc: 'Inhale, hold, exhale, hold — each 4 counts. Resets your nervous system instantly.',
    color: '#4d7cfe',
    steps: ['Breathe IN slowly for 4 seconds', 'HOLD your breath for 4 seconds', 'Breathe OUT for 4 seconds', 'HOLD empty for 4 seconds — repeat'],
  },
  {
    id: 'grounding', icon: '🌍', title: '5-4-3-2-1 Grounding', duration: '5 min',
    desc: 'Anchor yourself to the present moment using all 5 senses.',
    color: '#34d399',
    steps: ['Name 5 things you can SEE around you', 'Touch 4 things and notice their texture', 'Listen for 3 distinct SOUNDS right now', 'Identify 2 things you can SMELL', 'Notice 1 thing you can TASTE'],
  },
  {
    id: 'body', icon: '🧘', title: 'Body Scan', duration: '6 min',
    desc: 'Release held tension by slowly scanning and softening each part of your body.',
    color: '#818cf8',
    steps: ['Close your eyes. Take 3 slow, deep breaths', 'Focus on your FEET — soften any tension', 'Move up to your LEGS and HIPS — let go', 'Your CHEST and SHOULDERS — let them drop', 'Your NECK, JAW and FACE — completely soften'],
  },
  {
    id: 'gratitude', icon: '🙏', title: 'Gratitude Reset', duration: '3 min',
    desc: 'Shift your mindset by intentionally focusing on what is already good.',
    color: '#fbbf24',
    steps: ['Think of 1 person you are truly grateful for', 'Recall 1 experience today you can appreciate', 'Identify 1 strength or quality you value in yourself', 'Say "thank you" quietly and mean it', 'Take one slow breath and let warmth fill your chest'],
  },
  {
    id: 'affirmations', icon: '💪', title: 'Power Affirmations', duration: '2 min',
    desc: 'Reprogram your inner voice with statements that are true and empowering.',
    color: '#f472b6',
    steps: ['"I am capable of handling whatever comes my way"', '"I deserve to feel calm, safe, and at peace"', '"My feelings are valid — and they are temporary"', '"I am growing a little stronger every single day"', '"I choose to treat myself with patience and kindness"'],
  },
]

export default function Exercises({ navigate }: { navigate: (s: Screen) => void }) {
  const [active, setActive] = useState<string | null>(null)
  const [step, setStep] = useState(0)
  const [done, setDone] = useState(false)

  const ex = exercises.find(e => e.id === active)

  const finish = () => { setDone(true); setTimeout(() => { setActive(null); setStep(0); setDone(false) }, 2000) }

  if (active && ex) {
    if (done) {
      return (
        <div className="screen" style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', minHeight:'85vh', gap:16, textAlign:'center' }}>
          <div style={{ width:72, height:72, borderRadius:'50%', background:`${ex.color}20`, border:`1px solid ${ex.color}44`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:32, animation:'popIn 0.3s ease' }}>
            ✓
          </div>
          <h2 style={{ fontSize:22, fontWeight:800 }}>Well done!</h2>
          <p style={{ color:'var(--muted)', fontSize:14 }}>Take a moment to notice how you feel 🌿</p>
        </div>
      )
    }

    const progress = ((step) / ex.steps.length) * 100

    return (
      <div className="screen" style={{ paddingTop:52 }}>
        <button onClick={() => { setActive(null); setStep(0) }} style={{ background:'none', border:'none', color:'var(--muted)', cursor:'pointer', fontSize:13, padding:0, marginBottom:24, display:'flex', alignItems:'center', gap:6, fontFamily:'var(--font-body)' }}>
          ← Back to exercises
        </button>

        {/* Exercise header */}
        <div style={{ textAlign:'center', marginBottom:28 }}>
          <div style={{ width:64, height:64, borderRadius:'50%', background:`${ex.color}18`, border:`1px solid ${ex.color}33`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:30, margin:'0 auto 14px', boxShadow:`0 0 24px ${ex.color}22` }}>
            {ex.icon}
          </div>
          <h2 style={{ fontSize:22, fontWeight:800, marginBottom:6 }}>{ex.title}</h2>
          <p style={{ fontSize:13, color:'var(--muted)', lineHeight:1.6 }}>{ex.desc}</p>
        </div>

        {/* Progress bar */}
        <div style={{ height:2, background:'var(--surface3)', borderRadius:2, marginBottom:24, overflow:'hidden' }}>
          <div style={{ height:'100%', width:`${progress}%`, background:ex.color, borderRadius:2, transition:'width 0.4s ease', boxShadow:`0 0 8px ${ex.color}88` }} />
        </div>

        {/* Steps */}
        <div style={{ display:'flex', flexDirection:'column', gap:8, marginBottom:28 }}>
          {ex.steps.map((s, i) => (
            <div key={i} style={{
              padding:'15px 18px', borderRadius:13,
              border:`1.5px solid ${i === step ? ex.color : 'var(--border2)'}`,
              background: i === step ? `${ex.color}12` : i < step ? 'transparent' : 'var(--surface)',
              display:'flex', alignItems:'center', gap:14,
              opacity: i < step ? 0.45 : 1,
              transition:'all 0.3s',
            }}>
              <div style={{
                width:26, height:26, borderRadius:'50%', flexShrink:0,
                background: i < step ? '#34d399' : i === step ? ex.color : 'var(--surface2)',
                display:'flex', alignItems:'center', justifyContent:'center',
                fontSize:12, fontWeight:700, color:'#fff',
              }}>
                {i < step ? '✓' : i + 1}
              </div>
              <span style={{ fontSize:13, lineHeight:1.5 }}>{s}</span>
            </div>
          ))}
        </div>

        {step < ex.steps.length - 1 ? (
          <button className="btn btn-primary" onClick={() => setStep(s => s + 1)} style={{ background: ex.color, boxShadow:`0 4px 22px ${ex.color}44` }}>
            Next Step →
          </button>
        ) : (
          <button className="btn btn-primary" onClick={finish} style={{ background:'#34d399', boxShadow:'0 4px 22px rgba(52,211,153,0.35)' }}>
            ✓ Complete Exercise
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="screen" style={{ paddingTop:52 }}>
      <div className="screen-header" style={{ paddingTop:0, paddingBottom:20 }}>
        <div className="screen-tag fade-up">Calm</div>
        <h2 className="screen-title fade-up-1">Wellness Exercises</h2>
        <p className="screen-sub fade-up-2">Guided practices to calm your mind and body.</p>
      </div>

      {exercises.map((ex, i) => (
        <div
          key={ex.id}
          className="ex-card"
          style={{ animationDelay:`${i * 0.07}s`, animation:'fadeUp 0.4s ease both' }}
          onClick={() => { setActive(ex.id); setStep(0) }}
        >
          <div className="ex-icon" style={{ background:`${ex.color}14`, border:`1px solid ${ex.color}33` }}>
            {ex.icon}
          </div>
          <div style={{ flex:1, minWidth:0 }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:4 }}>
              <span style={{ fontWeight:700, fontSize:15 }}>{ex.title}</span>
              <span style={{ fontSize:10, color:'var(--muted2)', background:'var(--surface2)', padding:'3px 9px', borderRadius:20, border:'1px solid var(--border2)', flexShrink:0, marginLeft:8 }}>{ex.duration}</span>
            </div>
            <p style={{ fontSize:12, color:'var(--muted)', lineHeight:1.55 }}>{ex.desc}</p>
          </div>
        </div>
      ))}

      <div style={{ textAlign:'center', padding:'8px 0 4px', fontSize:12, color:'var(--muted2)' }}>
        Need more support?{' '}
        <a href="tel:+233800111" style={{ color:'#f9a8d4', textDecoration:'none', fontWeight:600 }}>Talk to a professional →</a>
      </div>
    </div>
  )
}
