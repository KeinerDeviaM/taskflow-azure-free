import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { authApi } from '../services/api'

const AuthContext = createContext(null)

const STORAGE_KEY = 'taskflow-auth'

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  })

  useEffect(() => {
    if (session) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
    } else {
      localStorage.removeItem(STORAGE_KEY)
    }
  }, [session])

  async function login(email, password) {
    const response = await authApi.login({ email, password })
    setSession(response)
    return response
  }

  async function refreshSession() {
    if (!session?.refreshToken) return null
    try {
      const refreshed = await authApi.refresh({ refreshToken: session.refreshToken })
      const next = { ...refreshed }
      setSession(next)
      return next
    } catch (error) {
      logout()
      throw error
    }
  }

  async function loadMe() {
    if (!session?.accessToken) return null
    return authApi.me(session.accessToken)
  }

  function logout() {
    setSession(null)
  }

  const value = useMemo(() => ({
    session,
    accessToken: session?.accessToken ?? null,
    refreshToken: session?.refreshToken ?? null,
    user: session?.user ?? null,
    isAuthenticated: Boolean(session?.accessToken),
    login,
    logout,
    refreshSession,
    loadMe
  }), [session])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
