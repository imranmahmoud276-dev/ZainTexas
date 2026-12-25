import axios from 'axios'
import { api } from '../../../shared/api/http'
import type { Book, BookInput } from '../types/book.types'

export interface BookQuery {
  search?: string
  category?: string
}

export async function fetchBooks(query: BookQuery = {}): Promise<Book[]> {
  const { data } = await api.get<Book[]>('/books', {
    params: {
      ...(query.search?.trim() ? { search: query.search.trim() } : {}),
      ...(query.category ? { category: query.category } : {}),
    },
  })
  return data
}

export async function fetchBook(id: string): Promise<Book | undefined> {
  try {
    const { data } = await api.get<Book>(`/books/${encodeURIComponent(id)}`)
    return data
  } catch (err) {
    if (axios.isAxiosError(err) && err.response?.status === 404) {
      return undefined
    }
    throw err
  }
}

// ----- Owner only -----

export async function fetchAllBooks(): Promise<Book[]> {
  const { data } = await api.get<Book[]>('/books/admin')
  return data
}

export async function createBook(input: BookInput): Promise<Book> {
  const { data } = await api.post<Book>('/books', input)
  return data
}

export async function updateBook(id: string, changes: Partial<BookInput> & { active?: boolean }): Promise<Book> {
  const { data } = await api.patch<Book>(`/books/${encodeURIComponent(id)}`, changes)
  return data
}
