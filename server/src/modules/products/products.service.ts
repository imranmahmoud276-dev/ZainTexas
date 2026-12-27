import type { Prisma, Product as PrismaProduct } from '../../generated/prisma/client'
import { prisma, writeAuditLog } from '../../shared'
import type { NewProduct, PriceChange, Product, ProductUpdate } from './products.types'

const ENTITY = 'Product'
const CREATED = 'PRODUCT_CREATED'
const PRICE_CHANGED = 'PRODUCT_PRICE_CHANGED'

function toProductDto(row: PrismaProduct): Product {
  return {
    id: row.id,
    name: row.name,
    nameAm: row.nameAm,
    category: row.category,
    priceSantim: row.priceSantim,
    description: row.description,
    descriptionAm: row.descriptionAm,
    badge: row.badge ?? undefined,
    featured: row.featured,
    showOnPublicMenu: row.showOnPublicMenu,
    sortOrder: row.sortOrder,
    active: row.active,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }
}

export async function listProducts({ includeInactive = false } = {}): Promise<Product[]> {
  const rows = await prisma.product.findMany({
    where: includeInactive ? {} : { active: true },
    orderBy: [{ category: 'asc' }, { sortOrder: 'asc' }, { name: 'asc' }],
  })
  return rows.map(toProductDto)
}

/** The first price goes in the audit log too, so the price history is complete. */
export async function createProduct(input: NewProduct, actorId: string): Promise<Product> {
  const row = await prisma.$transaction(async (tx) => {
    const last = await tx.product.aggregate({ _max: { sortOrder: true } })
    const created = await tx.product.create({
      data: { ...input, sortOrder: (last._max.sortOrder ?? 0) + 1 },
    })
    await writeAuditLog(tx, {
      userId: actorId,
      action: CREATED,
      entity: ENTITY,
      entityId: created.id,
      after: { priceSantim: created.priceSantim },
    })
    return created
  })
  return toProductDto(row)
}

/** Hide by sending { active: false }; products are never hard-deleted. */
export async function updateProduct(
  id: string,
  changes: ProductUpdate,
  actorId: string,
): Promise<Product | undefined> {
  const row = await prisma.$transaction(async (tx) => {
    // Lock the row, so two price changes at once each log the right "before" price.
    await tx.$queryRaw`SELECT "id" FROM "Product" WHERE "id" = ${id} FOR UPDATE`
    const existing = await tx.product.findUnique({ where: { id } })
    if (!existing) return undefined

    const updated = await tx.product.update({ where: { id }, data: changes })

    if (updated.priceSantim !== existing.priceSantim) {
      await writeAuditLog(tx, {
        userId: actorId,
        action: PRICE_CHANGED,
        entity: ENTITY,
        entityId: id,
        before: { priceSantim: existing.priceSantim },
        after: { priceSantim: updated.priceSantim },
      })
    }
    if (updated.active !== existing.active) {
      await writeAuditLog(tx, {
        userId: actorId,
        action: updated.active ? 'PRODUCT_SHOWN' : 'PRODUCT_HIDDEN',
        entity: ENTITY,
        entityId: id,
        before: { active: existing.active },
        after: { active: updated.active },
      })
    }
    return updated
  })
  return row && toProductDto(row)
}

function priceIn(value: Prisma.JsonValue): number | null {
  const price = (value as { priceSantim?: unknown } | null)?.priceSantim
  return typeof price === 'number' ? price : null
}

/** Newest first. Undefined when the product doesn't exist. */
export async function listPriceHistory(id: string): Promise<PriceChange[] | undefined> {
  const product = await prisma.product.findUnique({ where: { id }, select: { id: true } })
  if (!product) return undefined

  const rows = await prisma.auditLog.findMany({
    where: { entity: ENTITY, entityId: id, action: { in: [CREATED, PRICE_CHANGED] } },
    include: { user: { select: { name: true } } },
    orderBy: { createdAt: 'desc' },
  })
  return rows.flatMap((row) => {
    const afterSantim = priceIn(row.after)
    if (afterSantim === null) return []
    return [
      {
        id: row.id,
        beforeSantim: priceIn(row.before),
        afterSantim,
        changedBy: row.user.name,
        changedAt: row.createdAt.toISOString(),
      },
    ]
  })
}
