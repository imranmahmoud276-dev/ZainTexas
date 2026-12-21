import type { Role } from '../../auth'

export type UserStatus = 'PENDING' | 'ACTIVE' | 'DISABLED'

export interface EmployeeRow {
  id: string
  name: string
  username: string
  phone: string | null
  role: Role
  status: UserStatus
  createdAt: string
}
