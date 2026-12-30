import { api } from '../../../shared/api/http'
import type { Expense, ExpenseCorrection, ExpenseDetails, ExpenseFilter } from '../types/expense.types'

/** Employees get only the expenses they recorded; the owner gets all of them. */
export async function fetchExpenses(filter: ExpenseFilter): Promise<Expense[]> {
  const { data } = await api.get<Expense[]>('/expenses', { params: filter })
  return data
}

/** Reuse the same id when trying again, so a lost reply can't save the expense twice. */
export async function createExpense(id: string, details: ExpenseDetails): Promise<Expense> {
  const { data } = await api.post<Expense>('/expenses', { id, ...details })
  return data
}

// ----- Owner only -----

/** Send only what changed. */
export async function correctExpense(
  id: string,
  changes: Partial<ExpenseDetails>,
  reason: string,
): Promise<Expense> {
  const { data } = await api.patch<Expense>(`/expenses/${encodeURIComponent(id)}`, { ...changes, reason })
  return data
}

export async function voidExpense(id: string, reason: string): Promise<Expense> {
  const { data } = await api.patch<Expense>(`/expenses/${encodeURIComponent(id)}`, { status: 'VOIDED', reason })
  return data
}

export async function fetchCorrections(id: string): Promise<ExpenseCorrection[]> {
  const { data } = await api.get<ExpenseCorrection[]>(`/expenses/${encodeURIComponent(id)}/history`)
  return data
}
