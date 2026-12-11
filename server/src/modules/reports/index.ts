/**
 * Owner: Niana
 * Scope: Reports & Dashboard module (Phase 1; Cash Count & Export in Phase 2)
 *
 * Expected files:
 * - reports.routes.ts    GET /api/reports/summary, /sales, /expenses
 * - reports.controller.ts
 * - reports.service.ts
 *
 * Critical Rules:
 * - Protected by requireAuth + requireRole('OWNER').
 * - Exclude VOIDED orders from revenue totals (report void counts/totals separately).
 * - Use Africa/Addis_Ababa timezone boundaries for daily/weekly/monthly reports.
 * - Clearly distinguish revenue vs estimated profit (until Phase 2 COGS/recipes exist).
 */

export {}
