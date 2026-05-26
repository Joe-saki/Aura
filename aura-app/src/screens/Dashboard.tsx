import type { Screen, UserProfile } from '../App'

const moodColors: Record<number, string> = { 1:'#818cf8', 2:'#8b5cf6', 3:'#38bdf8', 4:'#34d399', 5:'#fbbf24' }
const moodEmojis: Record<number, string> = { 1:'😔', 2:'😕', 3:'😐', 4:'🙂', 5:'😄' }
const moodLabels: Record<number, string> = { 1:'Very Low', 2:'Low', 3:'Okay', 4:'Good', 5:'Great' }

export default function Dashboard({ profile, navigate }: { profile: UserProfile; navigate: (s: Screen) => void }) {
  const history = profile.moodHistory.slice(-7)
  const avg = history.length ? history.reduce((a, b) => a + b.score, 0) / history.length : 0
  const avgRounded = Math.round(avg)
  const trend = history.length >= 2
    ? history[history.length - 1].score - history[history.length - 2].score
    : 0

  return (
    <div className="screen" style={{ paddingTop:52 }}>
      <div className="screen-header" style={{ paddingTop:0, paddingBottom:20 }}>
        <div className="screen-tag fade-up">Insights</div>
        <h2 className="screen-title fade-up-1">Your Progress</h2>
        <p className="screen-sub fade-up-2">Track how you've been feeling over time.</p>
      </div>

      {/* Stats row */}
      <div className="fade-up-2" style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:9, marginBottom:16 }}>
        <div className="stat-pill">
          <div className="stat-num" style={{ color:'#ff8c3a' }}>{profile.streak}</div>
          <div className="stat-lbl">Streak 🔥</div>
        </div>
        <div className="stat-pill">
          <div className="stat-num" style={{ color:'var(--blue-lt)' }}>{history.length}</div>
          <div className="stat-lbl">Check-ins</div>
        </div>
        <div className="stat-pill">
          <div className="stat-num" style={{ color: avgRounded ? moodColors[avgRounded] : 'var(--muted)' }}>
            {avgRounded ? moodEmojis[avgRounded] : '—'}
          </div>
          <div className="stat-lbl">Avg Mood</div>
        </div>
      </div>

      {/* Trend indicator */}
      {history.length >= 2 && (
        <div className="fade-up-3" style={{ marginBottom:16 }}>
          <div style={{ display:'flex', alignItems:'center', gap:10, padding:'12px 16px', background:'var(--surface)', border:'1px solid var(--border2)', borderRadius:12 }}>
            <span style={{ fontSize:22 }}>{trend > 0 ? '📈' : trend < 0 ? '📉' : '➡️'}</span>
            <div>
              <div style={{ fontSize:13, fontWeight:600 }}>
                {trend > 0 ? 'Trending up' : trend < 0 ? 'Trending down' : 'Holding steady'}
              </div>
              <div style={{ fontSize:11, color:'var(--muted)', marginTop:2 }}>
                {trend > 0 ? 'Great momentum — keep going!' : trend < 0 ? 'A tough stretch. Aura is here for you.' : 'Consistent energy this week.'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bar chart */}
      <div className="card fade-up-3" style={{ marginBottom:16 }}>
        <div style={{ fontSize:13, fontWeight:700, marginBottom:16, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <span>Last 7 Check-ins</span>
          {avgRounded > 0 && <span style={{ fontSize:11, color: moodColors[avgRounded], fontWeight:600 }}>{moodLabels[avgRounded]} on avg</span>}
        </div>
        {history.length === 0 ? (
          <div style={{ textAlign:'center', color:'var(--muted)', fontSize:13, padding:'28px 0', lineHeight:1.8 }}>
            No check-ins yet.<br />
            <button onClick={() => navigate('mood')} style={{ background:'none', border:'none', color:'var(--blue-lt)', cursor:'pointer', fontWeight:600, fontSize:13, marginTop:6, fontFamily:'var(--font-body)' }}>
              Start your first check-in →
            </button>
          </div>
        ) : (
          <div className="bar-chart">
            {history.map((h, i) => (
              <div key={i} className="bar-wrap">
                <span style={{ fontSize:13 }}>{moodEmojis[Math.round(h.score)]}</span>
                <div className="bar" style={{
                  height:`${(h.score / 5) * 72}px`,
                  background:`linear-gradient(to top, ${moodColors[Math.round(h.score)]}66, ${moodColors[Math.round(h.score)]})`,
                }} />
                <span className="bar-label">{h.date.split(' ')[0]}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* History list */}
      {history.length > 0 && (
        <div className="fade-up-4">
          <div style={{ fontSize:12, fontWeight:600, color:'var(--muted)', marginBottom:10, letterSpacing:0.5, textTransform:'uppercase', letterSpacing:'2px' }}>Recent Entries</div>
          {[...history].reverse().map((h, i) => (
            <div key={i} style={{ display:'flex', alignItems:'center', gap:12, padding:'12px 14px', background:'var(--surface)', border:'1px solid var(--border2)', borderRadius:12, marginBottom:8 }}>
              <div style={{ width:38, height:38, borderRadius:10, background:`${moodColors[Math.round(h.score)]}18`, border:`1px solid ${moodColors[Math.round(h.score)]}33`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, flexShrink:0 }}>
                {moodEmojis[Math.round(h.score)]}
              </div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:12, color:'var(--muted)', marginBottom:2 }}>{h.date}</div>
                {h.note && <div style={{ fontSize:12, color:'var(--white)', opacity:0.7, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>"{h.note}"</div>}
              </div>
              <div style={{ fontSize:14, fontWeight:800, color: moodColors[Math.round(h.score)], fontFamily:'var(--font-mono)' }}>{h.score}/5</div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
