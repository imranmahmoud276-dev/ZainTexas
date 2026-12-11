/**
 * Owner: AnbuHabib
 * Scope: Products module (Phase 1)
 *
 * Expected files:
 * - products.routes.ts   GET /api/products, POST /api/products, PATCH /api/products/:id
 * - products.controller.ts
 * - products.service.ts
 *
 * Critical Rules:
 * - All authenticated users can read active products (for POS).
 * - Only OWNER can create, edit, change price, or deactivate products.
 * - Every price change must write before/after values to AuditLog.
 * - Soft-deactivate (active = false) instead of hard-deleting.
 */

export {}
