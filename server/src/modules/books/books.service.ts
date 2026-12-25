import type { Book as PrismaBook, BookCategory as PrismaBookCategory, BookLanguage } from '../../generated/prisma/client'
import { prisma } from '../../shared/config/prisma'
import type { Book, BookCategory, BookUpdate, NewBook } from './books.types'

type BookWithCategory = PrismaBook & { category: PrismaBookCategory }

const LANGUAGE_TO_PRISMA: Record<Book['language'], BookLanguage> = {
  English: 'ENGLISH',
  Amharic: 'AMHARIC',
  Other: 'OTHER',
}

const LANGUAGE_FROM_PRISMA: Record<BookLanguage, Book['language']> = {
  ENGLISH: 'English',
  AMHARIC: 'Amharic',
  OTHER: 'Other',
}

function toBookDto(row: BookWithCategory): Book {
  return {
    id: row.id,
    title: row.title,
    titleAm: row.titleAm ?? undefined,
    author: row.author,
    description: row.description,
    descriptionAm: row.descriptionAm ?? undefined,
    language: LANGUAGE_FROM_PRISMA[row.language],
    category: row.category.name,
    copies: row.copies,
    coverUrl: row.coverUrl ?? undefined,
    digitalFile:
      row.digitalFormat && row.digitalUrl
        ? {
            format: row.digitalFormat,
            url: row.digitalUrl,
            sizeKb: row.digitalSizeKb ?? undefined,
          }
        : undefined,
    active: row.active,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }
}

export interface BookFilter {
  search?: string
  category?: string
  includeInactive?: boolean
}

export async function listBookCategories(): Promise<BookCategory[]> {
  const rows = await prisma.bookCategory.findMany({ orderBy: { name: 'asc' } })
  return rows.map((c) => ({
    id: c.id,
    name: c.name,
    nameAm: c.nameAm ?? undefined,
    description: c.description ?? undefined,
    descriptionAm: c.descriptionAm ?? undefined,
    createdAt: c.createdAt.toISOString(),
    updatedAt: c.updatedAt.toISOString(),
  }))
}

export async function listBooks(filter: BookFilter = {}): Promise<Book[]> {
  const q = filter.search?.trim()
  const rows = await prisma.book.findMany({
    where: {
      ...(filter.includeInactive ? {} : { active: true }),
      ...(filter.category ? { category: { name: filter.category } } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: 'insensitive' } },
              { titleAm: { contains: q, mode: 'insensitive' } },
              { author: { contains: q, mode: 'insensitive' } },
            ],
          }
        : {}),
    },
    include: { category: true },
    orderBy: { createdAt: 'asc' },
  })
  return rows.map(toBookDto)
}

export async function getBook(id: string): Promise<Book | undefined> {
  const row = await prisma.book.findUnique({
    where: { id },
    include: { category: true },
  })
  return row ? toBookDto(row) : undefined
}

export async function createBook(input: NewBook): Promise<Book> {
  const row = await prisma.book.create({
    data: {
      title: input.title,
      titleAm: input.titleAm ?? null,
      author: input.author,
      description: input.description,
      descriptionAm: input.descriptionAm ?? null,
      language: LANGUAGE_TO_PRISMA[input.language],
      category: {
        connectOrCreate: {
          where: { name: input.category },
          create: { name: input.category },
        },
      },
      copies: input.copies,
      coverUrl: input.coverUrl ?? null,
      digitalFormat: input.digitalFile?.format ?? null,
      digitalUrl: input.digitalFile?.url ?? null,
      digitalSizeKb: input.digitalFile?.sizeKb ?? null,
    },
    include: { category: true },
  })
  return toBookDto(row)
}

/** Soft-deactivate by sending { active: false }; books are never hard-deleted. */
export async function updateBook(id: string, changes: BookUpdate): Promise<Book | undefined> {
  const existing = await prisma.book.findUnique({ where: { id } })
  if (!existing) return undefined

  const row = await prisma.book.update({
    where: { id },
    data: {
      ...(changes.title !== undefined ? { title: changes.title } : {}),
      ...('titleAm' in changes ? { titleAm: changes.titleAm ?? null } : {}),
      ...(changes.author !== undefined ? { author: changes.author } : {}),
      ...(changes.description !== undefined ? { description: changes.description } : {}),
      ...('descriptionAm' in changes ? { descriptionAm: changes.descriptionAm ?? null } : {}),
      ...(changes.language !== undefined ? { language: LANGUAGE_TO_PRISMA[changes.language] } : {}),
      ...(changes.category !== undefined
        ? {
            category: {
              connectOrCreate: {
                where: { name: changes.category },
                create: { name: changes.category },
              },
            },
          }
        : {}),
      ...(changes.copies !== undefined ? { copies: changes.copies } : {}),
      ...('coverUrl' in changes ? { coverUrl: changes.coverUrl ?? null } : {}),
      ...('digitalFile' in changes
        ? {
            digitalFormat: changes.digitalFile?.format ?? null,
            digitalUrl: changes.digitalFile?.url ?? null,
            digitalSizeKb: changes.digitalFile?.sizeKb ?? null,
          }
        : {}),
      ...(changes.active !== undefined ? { active: changes.active } : {}),
    },
    include: { category: true },
  })
  return toBookDto(row)
}
