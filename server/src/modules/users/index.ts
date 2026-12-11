/**
 * Owner: Imran
 * Scope: Employees / Users module (Phase 1, Owner only)
 *
 * Expected files:
 * - users.routes.ts      GET /api/users, POST /api/users, PATCH /api/users/:id, PATCH /api/users/:id/password
 * - users.controller.ts
 * - users.service.ts
 *
 * Rules:
 * - Protected by requireAuth + requireRole('OWNER').
 * - Deactivate accounts (active = false) instead of hard-deleting so order/expense history stays intact.
 */

export {}
