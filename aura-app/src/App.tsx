import { useState } from 'react'
import Onboarding from './screens/Onboarding'
import Home from './screens/Home'
import MoodCheck from './screens/MoodCheck'
import Chat from './screens/Chat'
import Journal from './screens/Journal'
import Dashboard from './screens/Dashboard'
import Exercises from './screens/Exercises'
import './index.css'

export type Screen = 'onboarding' | 'home' | 'mood' | 'chat' | 'journal' | 'dashboard' | 'exercises'

export type UserProfile = {
  name: string
  goal: string
  streak: number
  moodHistory: { date: string; score: number; note: string }[]
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('onboarding')
  const [profile, setProfile] = useState<UserProfile>({ name: '', goal: '', streak: 0, moodHistory: [] })
  const navigate = (s: Screen) => setScreen(s)

  if (screen === 'onboarding') {
    return <Onboarding onComplete={(name, goal) => { setProfile(p => ({ ...p, name, goal })); navigate('home') }} />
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
      {/* Sidebar / bottom nav */}
      <nav className="bottom-nav">
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => navigate(item.id as Screen)}
            className={screen === item.id ? 'active' : ''}
          >
            <span className="nav-icon">{item.icon}</span>
            <span>{item.label}</span>
            <div className="nav-pip" />
          </button>
        ))}
      </nav>

      {/* Main content wrapper for desktop */}
      <div className="desktop-main">
        {screen === 'home'      && <Home      profile={profile} navigate={navigate} />}
        {screen === 'mood'      && <MoodCheck profile={profile} setProfile={setProfile} navigate={navigate} />}
        {screen === 'chat'      && <Chat      profile={profile} navigate={navigate} />}
        {screen === 'journal'   && <Journal   profile={profile} setProfile={setProfile} navigate={navigate} />}
        {screen === 'dashboard' && <Dashboard profile={profile} navigate={navigate} />}
        {screen === 'exercises' && <Exercises navigate={navigate} />}
      </div>
    </div>
  )
}
