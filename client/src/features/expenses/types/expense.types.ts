export type ExpenseCategory = 'RENT' | 'SALARIES' | 'MILK' | 'SUPPLIES' | 'REPAIRS' | 'UTILITIES' | 'OTHER'
export type PaymentMethod = 'CASH' | 'TELEBIRR' | 'BANK'

/** The part of an expense that people fill in, and that the owner can correct. */
export interface ExpenseDetails {
  category: ExpenseCategory
  description: string
  /** Whole santim: 4000 = 40.00 ETB. */
  amountSantim: number
  paymentMethod: PaymentMethod
  /** YYYY-MM-DD, the day in Ethiopia the money was spent. */
  date: string
}

export interface Expense extends ExpenseDetails {
  id: string
  recordedBy: string
  recordedAt: string
  /** VOIDED = cancelled: still in the list, but not in the totals. Expenses are never deleted. */
  status: 'COMPLETED' | 'VOIDED'
  voidedBy?: string
  voidedAt?: string
  voidReason?: string
  corrected: boolean
}

export interface ExpenseFilter {
  from?: string
  to?: string
  category?: ExpenseCategory
}

export interface ExpenseCorrection {
  id: string
  /** Only the fields that changed. */
  before: Partial<ExpenseDetails>
  after: Partial<ExpenseDetails>
  reason: string
  changedBy: string
  changedAt: string
}
