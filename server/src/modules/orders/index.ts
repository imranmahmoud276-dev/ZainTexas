/**
 * Owner: Reem
 * Scope: POS Orders & Voids module (Phase 1 - Core Feature)
 *
 * Expected files:
 * - orders.routes.ts     POST /api/orders, GET /api/orders, GET /api/orders/:id, POST /api/orders/:id/void
 * - orders.controller.ts
 * - orders.service.ts
 *
 * Critical Rules:
 * - Idempotency: client sends a UUID order id; duplicate taps must return the existing order, never double-save.
 * - Server-authoritative prices: look up current Product.price in DB inside a transaction;
 *   never trust prices/totals from the request body.
 * - Snapshot unitPrice (and product names) on OrderItem at the time of sale.
 * - Payment methods: CASH, TELEBIRR, BANK (no credit sales, no receipts).
 * - Voids: OWNER only, require a reason, set status = VOIDED (never delete), and write to AuditLog.
 */

export {}
