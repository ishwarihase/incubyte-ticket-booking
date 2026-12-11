import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api.js'

const STORAGE_KEY = 'ticketbox.auth'

const AuthContext = createContext(null)

function readStoredSession() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

/** Holds the token and the signed-in user for the whole app. */
export function AuthProvider({ children }) {
  const [session, setSession] = useState(readStoredSession)
  const [booting, setBooting] = useState(Boolean(readStoredSession()?.token))

  const clear = useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEY)
    setSession(null)
  }, [])

  const persist = useCallback((token, user) => {
    const next = { token, user }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    setSession(next)
  }, [])

  // A stored token may have expired since the last visit: confirm it once.
  useEffect(() => {
    const stored = readStoredSession()
    if (!stored?.token) {
      setBooting(false)
      return
    }
    let cancelled = false
    api.auth
      .me(stored.token)
      .then((user) => {
        if (!cancelled) persist(stored.token, user)
      })
      .catch(() => {
        if (!cancelled) clear()
      })
      .finally(() => {
        if (!cancelled) setBooting(false)
      })
    return () => {
      cancelled = true
    }
  }, [persist, clear])

  const login = useCallback(
    async (email, password) => {
      const data = await api.auth.login({ email, password })
      persist(data.access_token, data.user)
      return data.user
    },
    [persist],
  )

  const register = useCallback(
    async (name, email, password) => {
      const data = await api.auth.register({ name, email, password })
      persist(data.access_token, data.user)
      return data.user
    },
    [persist],
  )

  const value = useMemo(
    () => ({
      token: session?.token ?? null,
      user: session?.user ?? null,
      isAdmin: session?.user?.role === 'admin',
      isSignedIn: Boolean(session?.token),
      booting,
      login,
      register,
      logout: clear,
    }),
    [session, booting, login, register, clear],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside an AuthProvider')
  return context
}
