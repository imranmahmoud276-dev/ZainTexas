/**
 * Owner: AnbuHabib
 * Scope: Products module (Phase 1)
 *
 * Files:
 * - products.routes.ts      signed in: GET /api/products (active products, for the POS)
 *                           owner:     GET /api/products/admin, POST /api/products,
 *                                      PATCH /api/products/:id, GET /api/products/:id/price-history
 * - products.controller.ts  input validation
 * - products.service.ts     database access and audit log
 * - products.types.ts
 *
 * Critical Rules:
 * - All authenticated users can read active products (for POS).
 * - Only OWNER can create, edit, change price, or deactivate products.
 * - Every price change must write before/after values to AuditLog.
 * - Soft-deactivate (active = false) instead of hard-deleting.
 */

export { default as productsRouter } from './products.routes'
