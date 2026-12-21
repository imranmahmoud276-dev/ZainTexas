import { useEffect, useState, type ReactNode } from 'react'
import { clearStoredToken, getStoredToken } from '../../shared/api/http'
import { fetchMe, loginRequest, logoutRequest, setupOwnerRequest, type RegisterPayload } from './api/authApi'
import { AuthContext } from './auth-context'
import type { AuthUser } from './types/auth.types'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(() => Boolean(getStoredToken()))

  useEffect(() => {
    const token = getStoredToken()
    if (!token) return

    let cancelled = false
    fetchMe()
      .then((me) => {
        if (!cancelled) setUser(me)
      })
      .catch(() => {
        clearStoredToken()
        if (!cancelled) setUser(null)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  async function login(identifier: string, password: string): Promise<AuthUser> {
    const res = await loginRequest(identifier, password)
    setUser(res.user)
    return res.user
  }

  async function setupOwner(payload: RegisterPayload): Promise<AuthUser> {
    const res = await setupOwnerRequest(payload)
    setUser(res.user)
    return res.user
  }

  async function logout(): Promise<void> {
    await logoutRequest()
    setUser(null)
  }

  return <AuthContext.Provider value={{ user, loading, login, setupOwner, logout }}>{children}</AuthContext.Provider>
}
