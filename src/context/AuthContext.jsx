import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import api from '../lib/api'

const AuthContext = createContext(null)

const TOKEN_KEY = 'zenve_doctor_token'
const DOCTOR_KEY = 'zenve_doctor_profile'

export function AuthProvider({ children }) {
  const [doctor, setDoctor] = useState(null)
  const [token, setToken] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const storedToken = localStorage.getItem(TOKEN_KEY)
    const storedDoctor = localStorage.getItem(DOCTOR_KEY)
    if (storedToken && storedDoctor) {
      setToken(storedToken)
      try {
        setDoctor(JSON.parse(storedDoctor))
      } catch {
        setDoctor(null)
      }
    }
    setLoading(false)
  }, [])

  const login = useCallback(async (email, password) => {
    const data = await api.login(email, password)
    localStorage.setItem(TOKEN_KEY, data.token)
    localStorage.setItem(DOCTOR_KEY, JSON.stringify(data.doctor))
    setToken(data.token)
    setDoctor(data.doctor)
    return data.doctor
  }, [])

  const register = useCallback((payload) => api.register(payload), [])

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(DOCTOR_KEY)
    setToken(null)
    setDoctor(null)
  }, [])

  return (
    <AuthContext.Provider value={{ doctor, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
