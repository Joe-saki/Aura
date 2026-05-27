import { useState, useRef, useEffect } from 'react'
import type { Screen, UserProfile } from '../App'

type Message = { role: 'user' | 'assistant'; content: string }

const SYSTEM = `You are Aura, a warm, emotionally intelligent AI wellness companion. Your role is to provide compassionate support, mindfulness guidance, and positive encouragement.

Rules:
- Be warm, gentle, and non-judgmental at all times
- Keep responses concise (2-4 sentences) unless guiding an exercise
- You are NOT a therapist — never diagnose or prescribe
- If someone seems in serious distress, gently encourage professional help
- Offer practical coping tools: breathing, grounding, journaling prompts
- Use supportive, human language — never clinical or cold
- Celebrate small wins warmly`

export default function Chat({ profile, navigate }: { profile: UserProfile; navigate: (s: Screen) => void }) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: `Hey ${profile.name} 💙 I'm Aura, your wellness companion. How are you feeling right now? You can share anything — I'm here to listen.` }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [showCrisis, setShowCrisis] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, loading])

  const send = async () => {
    if (!input.trim() || loading) return
    const text = input.trim()
    setInput('')

    const crisisWords = ['suicide', 'kill myself', 'end it', 'self harm', 'hurt myself']
    if (crisisWords.some(w => text.toLowerCase().includes(w))) setShowCrisis(true)

    const next: Message[] = [...messages, { role: 'user', content: text }]
    setMessages(next)
    setLoading(true)

    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          system: SYSTEM + `\n\nUser: ${profile.name}. Wellness goal: "${profile.goal}".`,
          messages: next.map(m => ({ role: m.role, content: m.content })),
        }),
      })
      const data = await res.json()
      const reply = data.content?.[0]?.text ?? "I'm here with you 💙 Can you tell me more?"
      setMessages(p => [...p, { role: 'assistant', content: reply }])
    } catch {
      setMessages(p => [...p, { role: 'assistant', content: "Connection dropped, but I'm not going anywhere. Try again? 💙" }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="chat-wrap">
      {/* Header */}
      <div className="chat-header-desktop" style={{ padding:'0 20px 14px', borderBottom:'1px solid var(--border2)', flexShrink:0, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <div style={{ width:40, height:40, borderRadius:'50%', background:'linear-gradient(135deg,#4d7cfe,#818cf8)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:18, boxShadow:'0 0 16px rgba(77,124,254,0.4)' }}>
            ✦
          </div>
          <div>
            <div style={{ fontWeight:700, fontSize:15, letterSpacing:'-0.2px' }}>Aura</div>
            <div style={{ fontSize:11, color:'#34d399', display:'flex', alignItems:'center', gap:4 }}>
              <span style={{ width:6, height:6, borderRadius:'50%', background:'#34d399', display:'inline-block' }} />
              Online
            </div>
          </div>
        </div>
        <div style={{ fontSize:11, color:'var(--muted2)', fontStyle:'italic', maxWidth:200, textAlign:'right', lineHeight:1.4 }}>
          Not a therapist — for support only
        </div>
      </div>

      {/* Crisis banner */}
      {showCrisis && (
        <div className="crisis-banner">
          <span style={{ fontSize:18, flexShrink:0 }}>🆘</span>
          <div>
            <div style={{ fontWeight:700, marginBottom:3 }}>You're not alone</div>
            <div>Please reach out: <a href="tel:+233800111" style={{ color:'#f9a8d4', fontWeight:700 }}>Crisis Helpline</a> or text someone you trust.</div>
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="chat-area">
        {messages.map((m, i) => (
          <div key={i} className={`bubble bubble-${m.role === 'assistant' ? 'ai' : 'user'}`}>
            {m.content}
          </div>
        ))}
        {loading && (
          <div className="bubble bubble-ai">
            <div className="typing"><span /><span /><span /></div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="chat-input-row">
        <input
          type="text"
          placeholder="Share how you're feeling…"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()}
          style={{ flex:1 }}
        />
        <button className="send-btn" onClick={send} disabled={!input.trim() || loading}>
          ➤
        </button>
      </div>
    </div>
  )
}
