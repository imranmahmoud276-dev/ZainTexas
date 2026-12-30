import { api, clearStoredToken, setStoredToken } from '../../../shared/api/http'
import type { AuthUser, LoginResponse } from '../types/auth.types'

export interface RegisterPayload {
  name: string
  username: string
  phone?: string
  password: string
}

export async function fetchSetupStatus(): Promise<{ hasOwner: boolean }> {
  const { data } = await api.get<{ hasOwner: boolean }>('/auth/setup-status')
  return data
}

export async function setupOwnerRequest(payload: RegisterPayload): Promise<LoginResponse> {
  const { data } = await api.post<LoginResponse>('/auth/setup-owner', payload)
  setStoredToken(data.token)
  return data
}

export async function registerEmployeeRequest(payload: RegisterPayload): Promise<{ message: string }> {
  const { data } = await api.post<{ message: string }>('/auth/register', payload)
  return data
}

export async function loginRequest(identifier: string, password: string): Promise<LoginResponse> {
  const { data } = await api.post<LoginResponse>('/auth/login', { identifier, password })
  setStoredToken(data.token)
  return data
}

export async function fetchMe(): Promise<AuthUser> {
  const { data } = await api.get<{ user: AuthUser }>('/auth/me')
  return data.user
}

export async function logoutRequest(): Promise<void> {
  try {
    await api.post('/auth/logout')
  } finally {
    clearStoredToken()
  }
}
