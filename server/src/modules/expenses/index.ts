/**
 * Owner: AnbuHabib
 * Scope: Expenses module (Phase 1)
 *
 * Files:
 * - expenses.routes.ts      signed in: GET /api/expenses, POST /api/expenses
 *                           owner:     PATCH /api/expenses/:id, GET /api/expenses/:id/history
 * - expenses.controller.ts  input validation
 * - expenses.service.ts     database access and audit log
 * - expenses.types.ts
 *
 * Critical Rules:
 * - Tie every expense to the logged-in employee (req.user.id), category, amount, date, paymentMethod.
 * - Employees see only the expenses they recorded; the owner sees all of them.
 * - No silent edits or deletes: only the OWNER can correct or cancel (void) an expense, a reason
 *   is required, and the before/after values are written to AuditLog. Nothing is hard-deleted.
 * - VOIDED expenses stay in the list. Leave them out of totals and reports.
 */

export { default as expensesRouter } from './expenses.routes'
