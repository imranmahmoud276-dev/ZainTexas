export type ExpenseCategory = 'RENT' | 'SALARIES' | 'MILK' | 'SUPPLIES' | 'REPAIRS' | 'UTILITIES' | 'OTHER'
export type PaymentMethod = 'CASH' | 'TELEBIRR' | 'BANK'
export type ExpenseStatus = 'COMPLETED' | 'VOIDED'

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
  status: ExpenseStatus
  /** Set when status is VOIDED. */
  voidedBy?: string
  voidedAt?: string
  voidReason?: string
  /** true when the owner has changed it; see the history for what changed. */
  corrected: boolean
}

export interface NewExpense extends ExpenseDetails {
  /** Made by the client, so sending the same expense twice saves it once. */
  id?: string
}

export interface ExpenseFilter {
  from?: string
  to?: string
  category?: ExpenseCategory
  /** Only expenses recorded by this user. */
  employeeId?: string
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
