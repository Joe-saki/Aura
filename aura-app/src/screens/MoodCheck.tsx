import { useState } from 'react'
import type { Screen, UserProfile } from '../App'

const moods = [
  { score: 1, emoji: '😔', label: 'Very Low',  color: '#818cf8' },
  { score: 2, emoji: '😕', label: 'Low',        color: '#8b5cf6' },
  { score: 3, emoji: '😐', label: 'Okay',       color: '#38bdf8' },
  { score: 4, emoji: '🙂', label: 'Good',       color: '#34d399' },
  { score: 5, emoji: '😄', label: 'Great',      color: '#fbbf24' },
]

export default function MoodCheck({ profile, setProfile, navigate }: {
  profile: UserProfile
  setProfile: React.Dispatch<React.SetStateAction<UserProfile>>
  navigate: (s: Screen) => void
}) {
  const [selected, setSelected] = useState<number | null>(null)
  const [note, setNote] = useState('')
  const [saved, setSaved] = useState(false)

  const selectedMood = moods.find(m => m.score === selected)

  const handleSave = () => {
    if (selected === null) return
    setProfile(p => ({
      ...p,
      streak: p.streak + 1,
      moodHistory: [...p.moodHistory, {
        date: new Date().toLocaleDateString('en-GB', { weekday: 'short', month: 'short', day: 'numeric' }),
        score: selected,
        note,
      }],
    }))
    setSaved(true)
    setTimeout(() => navigate('home'), 1800)
  }

  if (saved) {
    return (
      <div className="screen" style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', minHeight:'85vh', gap:16, textAlign:'center' }}>
        <div style={{ width:72, height:72, borderRadius:'50%', background:'rgba(52,211,153,0.15)', border:'1px solid rgba(52,211,153,0.3)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:32, animation:'popIn 0.3s ease' }}>
          ✓
        </div>
        <h2 style={{ fontSize:22, fontWeight:800 }}>Mood logged!</h2>
        <p style={{ color:'var(--muted)', fontSize:14 }}>Great job checking in today 🌟</p>
        <span className="badge badge-green">+1 streak day</span>
      </div>
    )
  }

  return (
    <div className="screen" style={{ paddingTop:52 }}>
      <div className="screen-header" style={{ paddingTop:0, paddingBottom:20 }}>
        <div className="screen-tag fade-up">Daily Check-in</div>
        <h2 className="screen-title fade-up-1">How are you feeling?</h2>
        <p className="screen-sub fade-up-2">Be honest — this is your safe space.</p>
      </div>

      {/* Mood selector */}
      <div className="mood-row fade-up-2">
        {moods.map(m => (
          <button
            key={m.score}
            className={`mood-btn ${selected === m.score ? 'selected' : ''}`}
            onClick={() => setSelected(m.score)}
            title={m.label}
            style={selected === m.score ? { borderColor: m.color, boxShadow: `0 8px 24px ${m.color}33` } : {}}
          >
            {m.emoji}
          </button>
        ))}
      </div>

      {/* Mood label */}
      {selectedMood && (
        <div className="fade-up" style={{ textAlign:'center', marginBottom:24 }}>
          <div style={{ fontSize:13, fontWeight:700, color: selectedMood.color, letterSpacing:0.5 }}>
            {selectedMood.label}
          </div>
          <div style={{ display:'flex', justifyContent:'center', gap:4, marginTop:8 }}>
            {moods.map(m => (
              <div key={m.score} style={{ width:6, height:6, borderRadius:'50%', background: selected === m.score ? m.color : 'var(--surface3)', transition:'all 0.2s' }} />
            ))}
          </div>
        </div>
      )}

      {/* Note */}
      <div className="fade-up-3" style={{ marginBottom:20 }}>
        <label style={{ fontSize:12, color:'var(--muted)', display:'block', marginBottom:8, fontWeight:500 }}>
          Add a note <span style={{ color:'var(--muted2)' }}>(optional)</span>
        </label>
        <textarea rows={3} placeholder="What's on your mind today?" value={note} onChange={e => setNote(e.target.value)} />
      </div>

      <button className="btn btn-primary fade-up-4" disabled={selected === null} onClick={handleSave} style={{ opacity: selected !== null ? 1 : 0.35, marginBottom:12 }}>
        Save Check-in
      </button>

      {/* Low mood nudge */}
      {selected !== null && selected <= 2 && (
        <div style={{ padding:'14px 16px', background:'var(--blue-dim)', border:'1px solid var(--border)', borderRadius:12, fontSize:13, color:'var(--muted)', animation:'fadeUp 0.35s ease' }}>
          💙 Feeling low?{' '}
          <button onClick={() => navigate('chat')} style={{ background:'none', border:'none', color:'var(--blue-lt)', cursor:'pointer', fontWeight:700, fontSize:13, padding:0, fontFamily:'var(--font-body)' }}>
            Talk to Aura →
          </button>
        </div>
      )}
    </div>
  )
}
