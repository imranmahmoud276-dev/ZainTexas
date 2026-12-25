/**
 * Owner: AnbuHabib
 * Scope: Books module (extra section, not in the README yet)
 *
 * Books on the Zain Texas coffee house shelf, with descriptions and optional
 * digital files (PDF / EPUB links).
 *
 * Files:
 * - books.routes.ts      public:  GET /api/books, GET /api/books/categories, GET /api/books/:id
 *                        owner:   GET /api/books/admin, POST /api/books, PATCH /api/books/:id
 * - books.controller.ts  input validation
 * - books.service.ts     in-memory mock store (until a Book model is added to schema.prisma)
 * - books.types.ts
 *
 * Rules:
 * - Anyone, logged in or not, can read active books (public Book Reading Corner).
 * - Only OWNER can add, edit or deactivate books.
 * - Soft-deactivate (active = false) instead of hard-deleting.
 */

export { default as booksRouter } from './books.routes'
