/**
 * Owner: AnbuHabib
 * Scope: Products & Editable Prices (Phase 1)
 *
 * Expected files:
 * - pages/        ProductsPage.tsx
 * - components/   ProductForm.tsx, ProductList.tsx
 * - api/          productsApi.ts
 * - types/        product.types.ts
 *
 * Requirements & Rules:
 * - Prices must NEVER be hard-coded; only OWNER can create/edit/deactivate products & prices.
 * - Every product needs English name (name) and Amharic name (nameAm).
 * - Deactivate products (active = false) instead of hard-deleting so past orders stay intact.
 * - Start with mock data until Imran finishes schema + auth setup.
 *
 * Done so far:
 * - api/productsApi.ts  fetchPublicMenu() for the menu on the public website (sample data)
 */

export { fetchPublicMenu, MENU_IS_SAMPLE } from './api/productsApi'
export type { MenuItem, ProductCategory } from './types/product.types'
