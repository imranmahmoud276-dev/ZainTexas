import { api } from '../../../shared/api/http'
import type { EmployeeRow } from '../types/employee.types'

export async function fetchEmployees(): Promise<EmployeeRow[]> {
  const { data } = await api.get<EmployeeRow[]>('/users')
  return data
}

export async function updateEmployeeStatus(id: string, status: 'ACTIVE' | 'DISABLED'): Promise<EmployeeRow> {
  const { data } = await api.patch<EmployeeRow>(`/users/${encodeURIComponent(id)}/status`, { status })
  return data
}

export async function resetEmployeePassword(id: string, password: string): Promise<void> {
  await api.patch(`/users/${encodeURIComponent(id)}/password`, { password })
}
