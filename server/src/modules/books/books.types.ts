export type DigitalFormat = 'PDF' | 'EPUB'

export interface DigitalFile {
  format: DigitalFormat
  /** Where the file can be opened or downloaded. Real uploads come later. */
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
  /** Number of physical copies on the shelf. */
  copies: number
  coverUrl?: string
  digitalFile?: DigitalFile
  active: boolean
  createdAt: string
  updatedAt: string
}

export interface BookCategory {
  id: string
  name: string
  nameAm?: string
  description?: string
  descriptionAm?: string
  createdAt: string
  updatedAt: string
}

export type NewBook = Omit<Book, 'id' | 'active' | 'createdAt' | 'updatedAt'>
export type BookUpdate = Partial<Omit<Book, 'id' | 'createdAt' | 'updatedAt'>>
