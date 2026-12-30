/**
 * Owner: AnbuHabib
 * Scope: Books (extra section, not in the README yet)
 *
 * Lists the books on the Zain Texas coffee house shelf, with descriptions
 * (English and optional Amharic) and an optional digital copy (PDF / EPUB link).
 *
 * Files:
 * - pages/        BooksPage.tsx       PUBLIC shelf, Figma design (needs the public layout from features/public)
 *                 BooksAdminPage.tsx  OWNER only (list incl. hidden, add, edit, hide/show)
 * - components/   BookForm.tsx
 * - api/          booksApi.ts (mock data until /api/books is mounted)
 * - types/        book.types.ts
 *
 * Routes for Imran to add in App.tsx:
 *   public:  not routed for now, the website shows sample books (features/public/data/books.ts)
 *   owner:   <Route path="books" element={<BooksAdminPage />} />   inside /app, behind RequireRole OWNER
 */

export { default as BooksPage } from './pages/BooksPage'
export { default as BooksAdminPage } from './pages/BooksAdminPage'
export type { Book } from './types/book.types'
