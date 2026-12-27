import type { Request, Response } from 'express'
import * as service from './products.service'
import type { NewProduct, ProductBadge, ProductCategory, ProductUpdate } from './products.types'

const CATEGORIES: ProductCategory[] = ['HOT_DRINKS', 'DAIRY', 'SNACKS', 'BOTTLED']
const BADGES: ProductBadge[] = ['POPULAR', 'NEW']
/** 100,000 ETB. Catches typing mistakes and stays far inside the database's integer range. */
const MAX_PRICE_SANTIM = 10_000_000

type Body = Record<string, unknown>

/** Validates a body. With partial=true, only the fields present are checked. */
function parseProduct(body: Body, partial: boolean): { data: ProductUpdate; errors: string[] } {
  const errors: string[] = []
  const data: ProductUpdate = {}

  for (const key of ['name', 'nameAm'] as const) {
    const v = body[key]
    if (v === undefined && partial) continue
    if (typeof v !== 'string' || !v.trim()) errors.push(`${key} is required`)
    else data[key] = v.trim()
  }

  if (body.category !== undefined || !partial) {
    if (!CATEGORIES.includes(body.category as ProductCategory)) {
      errors.push(`category must be one of ${CATEGORIES.join(', ')}`)
    } else data.category = body.category as ProductCategory
  }

  if (body.priceSantim !== undefined || !partial) {
    const price = body.priceSantim as number
    if (!Number.isInteger(price) || price <= 0 || price > MAX_PRICE_SANTIM) {
      errors.push(`priceSantim must be a whole number of santim from 1 to ${MAX_PRICE_SANTIM}`)
    } else data.priceSantim = price
  }

  for (const key of ['description', 'descriptionAm'] as const) {
    const v = body[key]
    if (v === undefined) continue
    if (typeof v !== 'string') errors.push(`${key} must be text`)
    else data[key] = v.trim()
  }

  if (body.badge !== undefined) {
    if (body.badge !== null && !BADGES.includes(body.badge as ProductBadge)) {
      errors.push('badge must be POPULAR, NEW or null')
    } else data.badge = body.badge as ProductBadge | null
  }

  for (const key of ['featured', 'showOnPublicMenu'] as const) {
    const v = body[key]
    if (v === undefined) continue
    if (typeof v !== 'boolean') errors.push(`${key} must be true or false`)
    else data[key] = v
  }

  if (partial && body.active !== undefined) {
    if (typeof body.active !== 'boolean') errors.push('active must be true or false')
    else data.active = body.active
  }

  return { data, errors }
}

/** Any signed-in user: active products only (for the POS). */
export async function list(_req: Request, res: Response) {
  res.json(await service.listProducts())
}

/** Owner only: every product, including hidden ones (active: false). */
export async function listAdmin(_req: Request, res: Response) {
  res.json(await service.listProducts({ includeInactive: true }))
}

export async function create(req: Request, res: Response) {
  const { data, errors } = parseProduct(req.body ?? {}, false)
  if (errors.length) return res.status(400).json({ errors })
  res.status(201).json(await service.createProduct(data as NewProduct, req.user!.id))
}

export async function update(req: Request<{ id: string }>, res: Response) {
  const { data, errors } = parseProduct(req.body ?? {}, true)
  if (errors.length) return res.status(400).json({ errors })
  const product = await service.updateProduct(req.params.id, data, req.user!.id)
  if (!product) return res.status(404).json({ error: 'Product not found' })
  res.json(product)
}

export async function priceHistory(req: Request<{ id: string }>, res: Response) {
  const history = await service.listPriceHistory(req.params.id)
  if (!history) return res.status(404).json({ error: 'Product not found' })
  res.json(history)
}
