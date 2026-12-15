// Mirrors server/src/modules/books/books.types.ts
export type DigitalFormat = 'PDF' | 'EPUB'

export interface DigitalFile {
  format: DigitalFormat
  url: string
  sizeKb?: number
}

export interface Book {
  id: string
  title: string
  titleAm?: string
  author: string
  description: string
  descriptionAm?: string
  language: 'English' | 'Amharic' | 'Other'
  category: string
  copies: number
  coverUrl?: string
  digitalFile?: DigitalFile
  active: boolean
  createdAt: string
  updatedAt: string
}

/** What the owner sends when adding or editing a book. */
export type BookInput = Omit<Book, 'id' | 'active' | 'createdAt' | 'updatedAt'>
