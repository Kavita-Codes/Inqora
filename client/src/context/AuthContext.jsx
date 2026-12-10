import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '../services/api'

const AuthContext = createContext(null)

const GUEST_USAGE = { plan: 'free', unlimited: false, limit: 10, used: 0, remaining: 10 }

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [usage, setUsage] = useState(GUEST_USAGE)
  const [savedCount, setSavedCount] = useState(0)
  const [loading, setLoading] = useState(true)

  const refreshSavedCount = useCallback(async () => {
    try {
      const { saved } = await api.getSaved()
      setSavedCount(saved?.length || 0)
      return saved?.length || 0
    } catch {
      setSavedCount(0)
      return 0
    }
  }, [])

  const refresh = useCallback(async () => {
    try {
      const data = await api.me()
      setUser(data.user)
      setUsage(data.usage || GUEST_USAGE)
      await refreshSavedCount()
    } catch {
      setUser(null)
      setUsage(GUEST_USAGE)
    } finally {
      setLoading(false)
    }
  }, [refreshSavedCount])

  useEffect(() => {
    refresh()
  }, [refresh])

  const login = useCallback(async (payload) => {
    const data = await api.login(payload)
    setUser(data.user)
    const profile = await api.me().catch(() => null)
    if (profile) {
      setUser(profile.user)
      setUsage(profile.usage || GUEST_USAGE)
    }
    await refreshSavedCount()
    return data
  }, [refreshSavedCount])

  const register = useCallback(async (payload) => {
    const data = await api.register(payload)
    setUser(data.user)
    const profile = await api.me().catch(() => null)
    if (profile) {
      setUser(profile.user)
      setUsage(profile.usage || GUEST_USAGE)
    }
    await refreshSavedCount()
    return data
  }, [refreshSavedCount])

  const logout = useCallback(() => {
    api.logout()
    setUser(null)
    setUsage(GUEST_USAGE)
    setSavedCount(0)
  }, [])

  const updateUser = useCallback((nextUser) => {
    setUser(nextUser)
  }, [])

  const setUsageFromSearch = useCallback((nextUsage) => {
    if (nextUsage) setUsage(nextUsage)
  }, [])

  const value = useMemo(
    () => ({
      user,
      usage,
      savedCount,
      loading,
      isAuthenticated: Boolean(user),
      isPro: Boolean(user && user.membership?.plan !== 'free' && user.membership?.status === 'active'),
      login,
      register,
      logout,
      refresh,
      updateUser,
      setUsageFromSearch,
      refreshSavedCount,
      setSavedCount
    }),
    [user, usage, savedCount, loading, login, register, logout, refresh, updateUser, setUsageFromSearch, refreshSavedCount]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within an AuthProvider')
  return context
}
