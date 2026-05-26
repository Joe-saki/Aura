// src/contexts/AuthContext.tsx
import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { auth, setAccessToken, type RemoteUser } from '../lib/api'

type AuthState = {
  user: (RemoteUser & { goal: string; streak: number }) | null
  loading: boolean
  login:    (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string, goal: string) => Promise<void>
  logout:   () => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser]       = useState<AuthState['user']>(null)
  const [loading, setLoading] = useState(true)

  // On mount: try silent refresh (if user has a refresh cookie)
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_URL ?? 'http://localhost:4000'}/api/auth/refresh`,
          { method: 'POST', credentials: 'include' }
        )
        if (res.ok) {
          const { access } = await res.json()
          setAccessToken(access)
          const me = await auth.me()
          setUser(me)
        }
      } catch { /* not logged in */ }
      finally { setLoading(false) }
    })()
  }, [])

  // Handle Google OAuth callback (#access=... in URL hash)
  useEffect(() => {
    const hash  = window.location.hash
    const match = hash.match(/access=([^&]+)/)
    if (match) {
      const token = match[1]
      setAccessToken(token)
      window.history.replaceState(null, '', window.location.pathname)
      auth.me().then(me => setUser(me)).catch(console.error)
    }
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const { access, user: u } = await auth.login({ email, password })
    setAccessToken(access)
    // fetch full profile (includes goal/streak)
    const me = await auth.me()
    setUser(me)
    void u // suppress unused warning
  }, [])

  const register = useCallback(async (
    name: string, email: string, password: string, goal: string
  ) => {
    const { access } = await auth.register({ name, email, password, goal })
    setAccessToken(access)
    const me = await auth.me()
    setUser(me)
  }, [])

  const logout = useCallback(async () => {
    await auth.logout().catch(console.error)
    setAccessToken(null)
    setUser(null)
  }, [])

  const refreshUser = useCallback(async () => {
    try { const me = await auth.me(); setUser(me) }
    catch { /* ignore */ }
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
