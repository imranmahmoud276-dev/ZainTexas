export type Role = 'OWNER' | 'EMPLOYEE'

export interface AuthUser {
  id: string
  name: string
  username: string
  phone: string | null
  role: Role
}

export interface LoginResponse {
  token: string
  user: AuthUser
}
