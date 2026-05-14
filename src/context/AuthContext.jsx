import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { userAPI } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('user')) } catch { return null }
  })
  const [loading, setLoading] = useState(true)

  // ✅ Memoize logout so fetchMe can safely depend on it
  const logout = useCallback(() => {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    localStorage.removeItem('user')
    setUser(null)
  }, [])

  // ✅ logout is now stable and can be in deps
  const fetchMe = useCallback(async () => {
    const token = localStorage.getItem('accessToken')
    if (!token) {
      setLoading(false)
      return
    }
    try {
      const { data } = await userAPI.getMe()
      setUser(data.data)
      localStorage.setItem('user', JSON.stringify(data.data))
    } catch {
      logout() // ✅ now correctly referenced
    } finally {
      setLoading(false) // ✅ always runs
    }
  }, [logout]) // ✅ proper dependency

  useEffect(() => { fetchMe() }, [fetchMe])

  const login = (tokens, userData) => {
    localStorage.setItem('accessToken', tokens.accessToken)
    localStorage.setItem('refreshToken', tokens.refreshToken)
    localStorage.setItem('user', JSON.stringify(userData))
    setUser(userData)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}