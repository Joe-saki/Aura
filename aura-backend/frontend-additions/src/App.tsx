// src/App.tsx  —  drop-in replacement for the original
// Changes: wraps app in AuthProvider, shows Auth screen when logged out,
// syncs mood/journal actions with the backend API.

import { useState, useEffect } from 'react'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { mood as moodApi, journal as journalApi, type MoodEntry } from './lib/api'

import AuthScreen  from './screens/Auth'
import Home        from './screens/Home'
import MoodCheck   from './screens/MoodCheck'
import Chat        from './screens/Chat'
import Journal     from './screens/Journal'
import Dashboard   from './screens/Dashboard'
import Exercises   from './screens/Exercises'
import './index.css'

export type Screen = 'home' | 'mood' | 'chat' | 'journal' | 'dashboard' | 'exercises'

export type UserProfile = {
  name:        string
  goal:        string
  streak:      number
  moodHistory: { date: string; score: number; note: string }[]
}

// ── Inner app (has access to AuthContext) ─────────────────────
function InnerApp() {
  const { user, loading, logout, refreshUser } = useAuth()
  const [screen, setScreen] = useState<Screen>('home')

  // Local profile mirrors the remote data for the existing screen components
  const [profile, setProfile] = useState<UserProfile>({
    name: '', goal: '', streak: 0, moodHistory: [],
  })

  // Sync profile from auth user whenever user changes
  useEffect(() => {
    if (!user) return
    setProfile(p => ({ ...p, name: user.name, goal: user.goal ?? '', streak: user.streak ?? 0 }))
  }, [user])

  // Load mood history from backend on mount / when user changes
  useEffect(() => {
    if (!user) return
    moodApi.list(30).then(entries => {
      setProfile(p => ({
        ...p,
        moodHistory: entries.map((e: MoodEntry) => ({
          date:  e.date,
          score: e.score,
          note:  e.note,
        })),
      }))
    }).catch(console.error)
  }, [user])

  const navigate = (s: Screen) => setScreen(s)

  if (loading) {
    return (
      <div style={{ height:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--bg)' }}>
        <div style={{ width:40, height:40, borderRadius:'50%', background:'linear-gradient(135deg,#4d7cfe,#818cf8)', animation:'spin 0.9s linear infinite' }} />
      </div>
    )
  }

  if (!user) return <AuthScreen />

  // ── Patched setProfile that also persists to backend ──────
  const setProfileAndSync: React.Dispatch<React.SetStateAction<UserProfile>> = (action) => {
    setProfile(prev => {
      const next = typeof action === 'function' ? action(prev) : action

      // If streak changed, it means a mood was logged → let backend handle streak
      if (next.moodHistory.length > prev.moodHistory.length) {
        const latest = next.moodHistory.at(-1)!
        moodApi.log({ score: latest.score, note: latest.note })
          .then(() => refreshUser())
          .catch(console.error)
      }

      return next
    })
  }

  const navItems = [
    { id: 'home',      icon: '⌂',  label: 'Home' },
    { id: 'mood',      icon: '◉',  label: 'Mood' },
    { id: 'chat',      icon: '✦',  label: 'Aura' },
    { id: 'dashboard', icon: '▦',  label: 'Stats' },
    { id: 'exercises', icon: '◈',  label: 'Calm' },
  ]

  return (
    <div className="app-shell">
      {screen === 'home'      && <Home      profile={profile} navigate={navigate} />}
      {screen === 'mood'      && <MoodCheck profile={profile} setProfile={setProfileAndSync} navigate={navigate} />}
      {screen === 'chat'      && <Chat      profile={profile} navigate={navigate} />}
      {screen === 'journal'   && <Journal   profile={profile} setProfile={setProfileAndSync} navigate={navigate} journalApi={journalApi} />}
      {screen === 'dashboard' && <Dashboard profile={profile} navigate={navigate} />}
      {screen === 'exercises' && <Exercises navigate={navigate} />}

      <nav className="bottom-nav">
        {navItems.map(item => (
          <button key={item.id} onClick={() => navigate(item.id as Screen)}
            className={screen === item.id ? 'active' : ''}>
            <span className="nav-icon">{item.icon}</span>
            <span>{item.label}</span>
            <div className="nav-pip" />
          </button>
        ))}
        {/* Sign out — small ghost button tucked in nav */}
        <button onClick={logout} style={{ flex:'0 0 auto', padding:'6px 10px' }} title="Sign out">
          <span className="nav-icon" style={{ fontSize:14 }}>↩</span>
          <span style={{ fontSize:9 }}>Out</span>
          <div className="nav-pip" />
        </button>
      </nav>
    </div>
  )
}

// ── Root with provider ────────────────────────────────────────
export default function App() {
  return (
    <AuthProvider>
      <InnerApp />
    </AuthProvider>
  )
}
