import { createContext } from 'react'
import type { RegisterPayload } from './api/authApi'
import type { AuthUser } from './types/auth.types'

export interface AuthContextValue {
  user: AuthUser | null
  loading: boolean
  login: (identifier: string, password: string) => Promise<AuthUser>
  setupOwner: (payload: RegisterPayload) => Promise<AuthUser>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
