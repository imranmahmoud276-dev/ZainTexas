/**
 * Owner: AnbuHabib
 * Scope: Expenses (Phase 1)
 *
 * Files:
 * - pages/        ExpensesPage.tsx  everyone signed in (add, list, filter); the owner also
 *                                   sees all staff's expenses, corrects and cancels them
 * - components/   ExpenseForm.tsx, ExpenseList.tsx, ExpenseSummary.tsx (total and by category),
 *                 VoidPanel.tsx, HistoryPanel.tsx
 * - api/          expensesApi.ts
 * - types/        expense.types.ts
 * - text.ts       English and Amharic words for these pages
 * - money.ts      birr <-> santim
 * - dates.ts      days and months in Ethiopian time
 *
 * Route for Imran to add in App.tsx:
 *   <Route path="expenses" element={<ExpensesPage />} />   inside /app, for both roles
 *
 * Requirements & Rules:
 * - Record category, description, amount, date, payment method, and the logged-in employee.
 * - List and filter expenses by date and category.
 * - No silent edits or deletes: corrections and cancellations need a reason and are logged.
 */

export { default as ExpensesPage } from './pages/ExpensesPage'
export type { Expense, ExpenseCategory } from './types/expense.types'
