import type { Screen, UserProfile } from '../App'

const tips = [
  'Even 5 minutes of deep breathing can lower cortisol levels significantly.',
  'Writing 3 gratitudes rewires your brain toward positivity within weeks.',
  'A 10-minute walk shifts your mood as effectively as light meditation.',
  'Consistent sleep schedules are the #1 factor in emotional resilience.',
  'Naming your emotions ("I feel anxious") reduces their intensity in the brain.',
]

const moodMap: Record<number, { label: string; emoji: string; color: string }> = {
  1: { label: 'Very Low',  emoji: '😔', color: '#818cf8' },
  2: { label: 'Low',       emoji: '😕', color: '#8b5cf6' },
  3: { label: 'Okay',      emoji: '😐', color: '#38bdf8' },
  4: { label: 'Good',      emoji: '🙂', color: '#34d399' },
  5: { label: 'Great',     emoji: '😄', color: '#fbbf24' },
}

export default function Home({ profile, navigate }: { profile: UserProfile; navigate: (s: Screen) => void }) {
  const h = new Date().getHours()
  const greeting = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
  const tip = tips[new Date().getDay() % tips.length]
  const last = profile.moodHistory.at(-1)
  const moodInfo = last ? moodMap[Math.round(last.score)] : null

  return (
    <div className="screen" style={{ paddingTop: 52 }}>

      {/* ── TOP BAR ── */}
      <div className="fade-up" style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:28 }}>
        <div>
          <div style={{ fontSize:12, color:'var(--muted)', marginBottom:3, letterSpacing:0.3 }}>{greeting} 👋</div>
          <h1 style={{ fontSize:28, fontWeight:800, letterSpacing:'-0.6px', lineHeight:1.15 }}>{profile.name}</h1>
          <div style={{ marginTop:6, display:'flex', alignItems:'center', gap:8 }}>
            <span className="badge badge-blue" style={{ fontSize:10 }}>Goal: {profile.goal}</span>
            {profile.streak > 0 && <span className="streak">🔥 {profile.streak}d</span>}
          </div>
        </div>
        {/* Avatar orb */}
        <div style={{ width:46, height:46, borderRadius:'50%', background:'linear-gradient(135deg,#4d7cfe,#818cf8)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, flexShrink:0, boxShadow:'0 0 20px rgba(77,124,254,0.35)' }}>
          {profile.name[0]?.toUpperCase() || '✦'}
        </div>
      </div>

      {/* ── MOOD SNAPSHOT ── */}
      {moodInfo ? (
        <div className="card-glow fade-up-1" style={{ marginBottom:14, display:'flex', alignItems:'center', gap:14 }}>
          <div style={{ width:52, height:52, borderRadius:14, background:'var(--surface2)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:28, flexShrink:0 }}>
            {moodInfo.emoji}
          </div>
          <div style={{ flex:1 }}>
            <div style={{ fontSize:11, color:'var(--muted)', marginBottom:3, letterSpacing:0.5 }}>Last check-in</div>
            <div style={{ fontSize:17, fontWeight:700, color: moodInfo.color }}>{moodInfo.label}</div>
            {last?.note && <div style={{ fontSize:12, color:'var(--muted)', marginTop:3, fontStyle:'italic' }}>"{last.note}"</div>}
          </div>
          <button onClick={() => navigate('mood')} style={{ background:'var(--blue-dim)', border:'1px solid var(--border)', borderRadius:8, color:'var(--blue-lt)', fontSize:11, fontWeight:600, padding:'7px 12px', cursor:'pointer', whiteSpace:'nowrap', fontFamily:'var(--font-body)' }}>
            Check in
          </button>
        </div>
      ) : (
        <button className="btn btn-primary fade-up-1" onClick={() => navigate('mood')} style={{ marginBottom:14, display:'flex', alignItems:'center', justifyContent:'center', gap:8 }}>
          <span>◉</span> How are you feeling today?
        </button>
      )}

      {/* ── QUICK ACTIONS ── */}
      <div className="quick-grid fade-up-2">
        {[
          { screen:'chat',      icon:'✦', title:'Talk to Aura',  desc:'AI companion' },
          { screen:'exercises', icon:'◈', title:'Exercises',     desc:'Breathe & relax' },
          { screen:'journal',   icon:'✎', title:'Journal',       desc:'Write & reflect' },
          { screen:'dashboard', icon:'▦', title:'Insights',      desc:'Track progress' },
        ].map(item => (
          <button key={item.screen} className="quick-card" onClick={() => navigate(item.screen as Screen)}>
            <span className="quick-icon">{item.icon}</span>
            <div className="quick-title">{item.title}</div>
            <div className="quick-desc">{item.desc}</div>
          </button>
        ))}
      </div>

      {/* ── DAILY TIP ── */}
      <div className="card fade-up-3" style={{ borderColor:'rgba(52,211,153,0.14)', background:'rgba(52,211,153,0.04)' }}>
        <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:10 }}>
          <span style={{ fontSize:14 }}>💡</span>
          <span style={{ fontSize:10, letterSpacing:2.5, textTransform:'uppercase', color:'#34d399', fontWeight:600 }}>Daily Insight</span>
        </div>
        <p style={{ fontSize:13, lineHeight:1.75, color:'var(--white)' }}>{tip}</p>
      </div>

      {/* ── CRISIS LINE ── */}
      <div style={{ textAlign:'center', padding:'10px 0 4px', fontSize:12, color:'var(--muted2)' }}>
        Need immediate support?{' '}
        <a href="tel:+233800111" style={{ color:'#f9a8d4', textDecoration:'none', fontWeight:600 }}>Talk to a professional →</a>
      </div>
    </div>
  )
}
