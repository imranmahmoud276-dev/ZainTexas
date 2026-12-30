import type { Request, Response } from 'express'
import * as service from './books.service'
import type { BookUpdate, DigitalFile, NewBook } from './books.types'

const LANGUAGES = ['English', 'Amharic', 'Other'] as const
const FORMATS = ['PDF', 'EPUB'] as const

type Body = Record<string, unknown>

function isHttpUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false
  try {
    const { protocol } = new URL(value)
    return protocol === 'http:' || protocol === 'https:'
  } catch {
    return false
  }
}

function optionalText(body: Body, key: string, errors: string[]): string | undefined {
  const v = body[key]
  if (v === undefined || v === null || v === '') return undefined
  if (typeof v !== 'string') errors.push(`${key} must be text`)
  return typeof v === 'string' ? v.trim() : undefined
}

function parseDigitalFile(v: unknown, errors: string[]): DigitalFile | undefined {
  if (v === undefined || v === null) return undefined
  const f = v as Body
  if (!FORMATS.includes(f.format as DigitalFile['format'])) errors.push('digitalFile.format must be PDF or EPUB')
  if (!isHttpUrl(f.url)) errors.push('digitalFile.url must be an http(s) link')
  if (f.sizeKb !== undefined && (typeof f.sizeKb !== 'number' || f.sizeKb < 0)) {
    errors.push('digitalFile.sizeKb must be a positive number')
  }
  return { format: f.format as DigitalFile['format'], url: f.url as string, sizeKb: f.sizeKb as number | undefined }
}

/** Validates a body. With partial=true, only the fields present are checked. */
function parseBook(body: Body, partial: boolean): { data: BookUpdate; errors: string[] } {
  const errors: string[] = []
  const data: BookUpdate = {}

  for (const key of ['title', 'author', 'description', 'category'] as const) {
    const v = body[key]
    if (v === undefined && partial) continue
    if (typeof v !== 'string' || !v.trim()) errors.push(`${key} is required`)
    else data[key] = v.trim()
  }

  if (body.language !== undefined || !partial) {
    if (!LANGUAGES.includes(body.language as NewBook['language'])) errors.push('language must be English, Amharic or Other')
    else data.language = body.language as NewBook['language']
  }

  if (body.copies !== undefined || !partial) {
    if (!Number.isInteger(body.copies) || (body.copies as number) < 0) errors.push('copies must be a whole number, 0 or more')
    else data.copies = body.copies as number
  }

  for (const key of ['titleAm', 'descriptionAm'] as const) {
    if (key in body) data[key] = optionalText(body, key, errors)
  }

  if ('coverUrl' in body) {
    if (body.coverUrl && !isHttpUrl(body.coverUrl)) errors.push('coverUrl must be an http(s) link')
    else data.coverUrl = (body.coverUrl as string) || undefined
  }

  if ('digitalFile' in body) data.digitalFile = parseDigitalFile(body.digitalFile, errors)

  if (partial && 'active' in body) {
    if (typeof body.active !== 'boolean') errors.push('active must be true or false')
    else data.active = body.active
  }

  return { data, errors }
}

/** Public: active books only. */
export async function list(req: Request, res: Response) {
  const { search, category } = req.query
  res.json(
    await service.listBooks({
      search: typeof search === 'string' ? search : undefined,
      category: typeof category === 'string' ? category : undefined,
    }),
  )
}

export async function getOne(req: Request<{ id: string }>, res: Response) {
  const book = await service.getBook(req.params.id)
  if (!book || !book.active) return res.status(404).json({ error: 'Book not found' })
  res.json(book)
}

export async function create(req: Request, res: Response) {
  const { data, errors } = parseBook(req.body ?? {}, false)
  if (errors.length) return res.status(400).json({ errors })
  res.status(201).json(await service.createBook(data as NewBook))
}

export async function update(req: Request<{ id: string }>, res: Response) {
  const { data, errors } = parseBook(req.body ?? {}, true)
  if (errors.length) return res.status(400).json({ errors })
  const book = await service.updateBook(req.params.id, data)
  if (!book) return res.status(404).json({ error: 'Book not found' })
  res.json(book)
}

/** Owner only: every book, including hidden ones (active: false). */
export async function listAdmin(_req: Request, res: Response) {
  res.json(await service.listBooks({ includeInactive: true }))
}

export async function listCategories(_req: Request, res: Response) {
  res.json(await service.listBookCategories())
}
