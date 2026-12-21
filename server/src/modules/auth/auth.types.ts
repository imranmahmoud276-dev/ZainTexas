import type { Role, UserStatus } from '../../generated/prisma/client'

export interface RegisterInput {
  name: string
  username: string
  phone?: string
  password: string
}

export interface AuthUserDto {
  id: string
  name: string
  username: string
  phone: string | null
  role: Role
  status?: UserStatus
}

export interface LoginResponseDto {
  token: string
  user: AuthUserDto
}
