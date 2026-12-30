/**
 * Owner: AnbuHabib
 * Scope: Products & Editable Prices (Phase 1)
 *
 * Files:
 * - pages/        ProductsPage.tsx  OWNER only (list incl. hidden, add, edit, change price, hide/show)
 * - components/   ProductForm.tsx, ProductList.tsx, PricePanel.tsx (new price + price history)
 * - api/          productsApi.ts    owner calls to /api/products, and fetchPublicMenu() for the
 *                                   menu on the public website (sample data)
 * - types/        product.types.ts
 * - text.ts       English and Amharic words for these pages
 * - money.ts      birr <-> santim
 *
 * Route for Imran to add in App.tsx:
 *   <Route path="products" element={<ProductsPage />} />   inside /app, behind RequireRole OWNER
 *
 * Requirements & Rules:
 * - Prices must NEVER be hard-coded; only OWNER can create/edit/deactivate products & prices.
 * - Every product needs English name (name) and Amharic name (nameAm).
 * - Deactivate products (active = false) instead of hard-deleting so past orders stay intact.
 */

export { fetchPublicMenu, MENU_IS_SAMPLE } from './api/productsApi'
export { default as ProductsPage } from './pages/ProductsPage'
export type { MenuItem, Product, ProductCategory } from './types/product.types'
