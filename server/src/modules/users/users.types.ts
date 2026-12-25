import type { Role, UserStatus } from '../../generated/prisma/client'

export interface UserRowDto {
  id: string
  name: string
  username: string
  phone: string | null
  role: Role
  status: UserStatus
  createdAt: string
}
