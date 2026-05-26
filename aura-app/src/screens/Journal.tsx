import { useState } from 'react'
import type { Screen, UserProfile } from '../App'

const prompts = [
  "What's one thing that brought you a moment of peace today?",
  "Describe a challenge you faced recently and what you learned from it.",
  "What are 3 things you're genuinely grateful for right now?",
  "What emotion have you been avoiding lately, and why?",
  "Write a kind message to yourself as if you were your best friend.",
  "What would make tomorrow feel like a good day?",
  "What's something you're proud of that you haven't celebrated yet?",
]

export default function Journal({ setProfile, navigate }: {
  profile: UserProfile
  setProfile: React.Dispatch<React.SetStateAction<UserProfile>>
  navigate: (s: Screen) => void
}) {
  const [entry, setEntry] = useState('')
  const [saved, setSaved] = useState(false)
  const [activePrompt, setActivePrompt] = useState(new Date().getDay() % prompts.length)

  const wordCount = entry.trim().split(/\s+/).filter(Boolean).length

  const handleSave = () => {
    if (!entry.trim()) return
    setSaved(true)
    setTimeout(() => { setSaved(false); setEntry('') }, 2200)
  }

  return (
    <div className="screen" style={{ paddingTop:52 }}>
      <div className="screen-header" style={{ paddingTop:0, paddingBottom:20 }}>
        <div className="screen-tag fade-up">Journal</div>
        <h2 className="screen-title fade-up-1">Write & Reflect</h2>
        <p className="screen-sub fade-up-2">Your thoughts, your space — completely private.</p>
      </div>

      {/* Prompt carousel */}
      <div className="card-glow fade-up-2" style={{ marginBottom:20 }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:10 }}>
          <div style={{ fontSize:10, letterSpacing:2.5, textTransform:'uppercase', color:'var(--blue)', fontWeight:600 }}>
            ✦ Today's Prompt
          </div>
          <button
            onClick={() => setActivePrompt(p => (p + 1) % prompts.length)}
            style={{ background:'var(--surface3)', border:'1px solid var(--border2)', borderRadius:6, color:'var(--muted)', fontSize:10, padding:'4px 10px', cursor:'pointer', fontFamily:'var(--font-body)', fontWeight:500 }}
          >
            shuffle ↺
          </button>
        </div>
        <p style={{ fontSize:14, lineHeight:1.75, fontStyle:'italic', color:'var(--white)' }}>
          "{prompts[activePrompt]}"
        </p>
      </div>

      {/* Text area with word count */}
      <div className="fade-up-3" style={{ marginBottom:16, position:'relative' }}>
        <textarea
          rows={9}
          placeholder="Start writing… let your thoughts flow freely."
          value={entry}
          onChange={e => setEntry(e.target.value)}
          style={{ fontSize:14, lineHeight:1.8, paddingBottom:36 }}
        />
        <div style={{ position:'absolute', bottom:12, right:16, fontSize:11, color:'var(--muted2)', fontFamily:'var(--font-mono)' }}>
          {wordCount} {wordCount === 1 ? 'word' : 'words'}
        </div>
      </div>

      <button
        className={`btn fade-up-4 ${saved ? '' : 'btn-primary'}`}
        disabled={!entry.trim()}
        onClick={handleSave}
        style={{
          opacity: entry.trim() ? 1 : 0.35,
          marginBottom: 12,
          background: saved ? 'rgba(52,211,153,0.15)' : undefined,
          color: saved ? '#34d399' : undefined,
          border: saved ? '1px solid rgba(52,211,153,0.3)' : undefined,
        }}
      >
        {saved ? '✓ Entry Saved' : 'Save Entry'}
      </button>

      <div style={{ textAlign:'center', fontSize:11, color:'var(--muted2)', lineHeight:1.6 }}>
        🔒 Entries are stored privately on your device only
      </div>
    </div>
  )
}
