import { randomUUID } from 'node:crypto'
import type { Book, BookCategory, BookUpdate, NewBook } from './books.types'

/**
 * In-memory store until a Book model exists in schema.prisma (owned by Imran).
 * Data resets when the server restarts.
 */
const now = () => new Date().toISOString()

const books: Book[] = [
  {
    id: 'b1',
    title: 'Fikir Eske Mekabir',
    titleAm: 'ፍቅር እስከ መቃብር',
    author: 'Haddis Alemayehu',
    description: 'A classic Ethiopian novel about love, class and tradition in Gojjam.',
    descriptionAm: 'በጎጃም ስለ ፍቅር፣ መደብና ባህል የሚተርክ የኢትዮጵያ ክላሲክ ልቦለድ።',
    language: 'Amharic',
    category: 'Fiction',
    copies: 2,
    active: true,
    createdAt: now(),
    updatedAt: now(),
  },
  {
    id: 'b2',
    title: 'The Coffee Book',
    author: 'Nina Luttinger & Gregory Dicum',
    description: 'The history of coffee from Ethiopian origins to the modern cup.',
    language: 'English',
    category: 'Coffee',
    copies: 1,
    digitalFile: { format: 'PDF', url: 'https://example.com/the-coffee-book.pdf', sizeKb: 2400 },
    active: true,
    createdAt: now(),
    updatedAt: now(),
  },
]

export interface BookFilter {
  search?: string
  category?: string
  includeInactive?: boolean
}

const categories: BookCategory[] = [
  { id: 'c1', name: 'Fiction', createdAt: now(), updatedAt: now() },
  { id: 'c2', name: 'Coffee', createdAt: now(), updatedAt: now() },
]

export function listBookCategories(): BookCategory[] {
  return categories
}

export function listBooks(filter: BookFilter = {}): Book[] {
  const q = filter.search?.trim().toLowerCase()
  return books.filter((b) => {
    if (!filter.includeInactive && !b.active) return false
    if (filter.category && b.category !== filter.category) return false
    if (q) {
      const haystack = [b.title, b.titleAm, b.author].filter(Boolean).join(' ').toLowerCase()
      if (!haystack.includes(q)) return false
    }
    return true
  })
}

export function getBook(id: string): Book | undefined {
  return books.find((b) => b.id === id)
}

export function createBook(input: NewBook): Book {
  const book: Book = { ...input, id: randomUUID(), active: true, createdAt: now(), updatedAt: now() }
  books.push(book)
  return book
}

/** Soft-deactivate by sending { active: false }; books are never hard-deleted. */
export function updateBook(id: string, changes: BookUpdate): Book | undefined {
  const book = getBook(id)
  if (!book) return undefined
  Object.assign(book, changes, { updatedAt: now() })
  return book
}
