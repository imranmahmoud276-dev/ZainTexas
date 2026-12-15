import type { Book, BookInput } from '../types/book.types'

/**
 * Mock data for now. When the shared Axios client (Imran) exists and the
 * server mounts /api/books, replace each function body with a real call.
 *
 * Public (no login):  GET /api/books?search=&category=   GET /api/books/:id
 * Owner only:         GET /api/books/admin   POST /api/books   PATCH /api/books/:id
 * The shared Axios client will attach the login token; these functions don't handle it.
 */
const mockBooks: Book[] = [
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
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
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
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
  },
  {
    id: 'b3',
    title: 'Dertogada',
    titleAm: 'ዴርቶጋዳ',
    author: 'Yismake Worku',
    description: 'A fast-paced Amharic thriller about a young scientist and a secret that reaches far beyond Ethiopia.',
    descriptionAm: 'ስለ አንድ ወጣት ሳይንቲስት እና ከኢትዮጵያ ባሻገር ስለሚደርስ ምስጢር የሚተርክ አጓጊ ልቦለድ።',
    language: 'Amharic',
    category: 'Fiction',
    copies: 4,
    active: true,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
  },
  {
    id: 'b4',
    title: 'The Shadow King',
    titleAm: 'የጥላው ንጉሥ',
    author: 'Maaza Mengiste',
    description: 'A novel about the women who fought in the Italian invasion of Ethiopia in 1935.',
    descriptionAm: 'በ1928 ዓ.ም. የጣሊያን ወረራ ወቅት ስለተዋጉ ሴቶች የሚተርክ ልቦለድ።',
    language: 'English',
    category: 'History',
    copies: 2,
    active: true,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
  },
  {
    id: 'b5',
    title: 'Oromay',
    titleAm: 'ኦሮማይ',
    author: 'Baalu Girma',
    description: 'A landmark Amharic novel set during the Red Star campaign in Eritrea.',
    descriptionAm: 'በቀይ ኮከብ ዘመቻ ወቅት የሚፈጸም ታዋቂ የአማርኛ ልቦለድ።',
    language: 'Amharic',
    category: 'Fiction',
    copies: 1,
    active: true,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
  },
  {
    id: 'b6',
    title: 'Cutting for Stone',
    author: 'Abraham Verghese',
    description: 'Twin brothers born in an Addis Ababa mission hospital grow up through medicine, love and revolution.',
    language: 'English',
    category: 'Fiction',
    copies: 2,
    active: true,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
  },
]

export interface BookQuery {
  search?: string
  category?: string
}

export async function fetchBooks(query: BookQuery = {}): Promise<Book[]> {
  const q = query.search?.trim().toLowerCase()
  return mockBooks.filter((b) => {
    if (!b.active) return false
    if (query.category && b.category !== query.category) return false
    if (q && ![b.title, b.titleAm, b.author].join(' ').toLowerCase().includes(q)) return false
    return true
  })
}

export async function fetchBook(id: string): Promise<Book | undefined> {
  return mockBooks.find((b) => b.id === id && b.active)
}

// ----- Owner only -----

const delay = () => new Promise((r) => setTimeout(r, 300))

/** All books, including hidden ones. Real call: GET /api/books/admin */
export async function fetchAllBooks(): Promise<Book[]> {
  await delay()
  return mockBooks.map((b) => ({ ...b }))
}

/** Real call: POST /api/books */
export async function createBook(input: BookInput): Promise<Book> {
  await delay()
  const now = new Date().toISOString()
  const book: Book = { ...input, id: crypto.randomUUID(), active: true, createdAt: now, updatedAt: now }
  mockBooks.push(book)
  return { ...book }
}

/** Real call: PATCH /api/books/:id. Hide with { active: false }; books are never deleted. */
export async function updateBook(id: string, changes: Partial<BookInput> & { active?: boolean }): Promise<Book> {
  await delay()
  const book = mockBooks.find((b) => b.id === id)
  if (!book) throw new Error('Book not found')
  Object.assign(book, changes, { updatedAt: new Date().toISOString() })
  return { ...book }
}
