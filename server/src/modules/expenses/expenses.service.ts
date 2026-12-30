import { randomUUID } from 'node:crypto'
import type { Prisma } from '../../generated/prisma/client'
import { getAddisDateString, getAddisDayRange, prisma, writeAuditLog } from '../../shared'
import type {
  Expense,
  ExpenseCorrection,
  ExpenseDetails,
  ExpenseFilter,
  NewExpense,
} from './expenses.types'

const ENTITY = 'Expense'
const CORRECTED = 'EXPENSE_CORRECTED'
const VOIDED = 'EXPENSE_VOIDED'

const withPeople = {
  employee: { select: { name: true } },
  voidedBy: { select: { name: true } },
} satisfies Prisma.ExpenseInclude

type ExpenseRow = Prisma.ExpenseGetPayload<{ include: typeof withPeople }>

function detailsOf(row: Omit<ExpenseRow, 'employee' | 'voidedBy'>): ExpenseDetails {
  return {
    category: row.category,
    description: row.description,
    amountSantim: row.amountSantim,
    paymentMethod: row.paymentMethod,
    date: getAddisDateString(row.expenseDate),
  }
}

function toExpenseDto(row: ExpenseRow, corrected: boolean): Expense {
  return {
    id: row.id,
    ...detailsOf(row),
    recordedBy: row.employee.name,
    recordedAt: row.createdAt.toISOString(),
    status: row.status,
    voidedBy: row.voidedBy?.name,
    voidedAt: row.voidedAt?.toISOString(),
    voidReason: row.voidReason ?? undefined,
    corrected,
  }
}

/** An expense is stored at the start of its day in Ethiopia, so day and month ranges include it. */
const dayToColumn = (date: string): Date => getAddisDayRange(date).start

/** Only the fields whose value is different, as before and after. */
function differences(before: ExpenseDetails, changes: Partial<ExpenseDetails>) {
  const changed = (Object.keys(changes) as (keyof ExpenseDetails)[]).filter((key) => changes[key] !== before[key])
  const pick = (from: Partial<ExpenseDetails>): Partial<ExpenseDetails> =>
    Object.fromEntries(changed.map((key) => [key, from[key]]))
  return { any: changed.length > 0, before: pick(before), after: pick(changes) }
}

/** Newest first, including cancelled ones (status VOIDED). `to` is included. */
export async function listExpenses({ from, to, category, employeeId }: ExpenseFilter): Promise<Expense[]> {
  const rows = await prisma.expense.findMany({
    where: {
      category,
      employeeId,
      expenseDate: {
        gte: from && getAddisDayRange(from).start,
        lt: to && getAddisDayRange(to).end,
      },
    },
    include: withPeople,
    orderBy: [{ expenseDate: 'desc' }, { createdAt: 'desc' }],
  })
  const corrections = await prisma.auditLog.findMany({
    where: { entity: ENTITY, action: CORRECTED, entityId: { in: rows.map((row) => row.id) } },
    select: { entityId: true },
    distinct: ['entityId'],
  })
  const corrected = new Set(corrections.map((c) => c.entityId))
  return rows.map((row) => toExpenseDto(row, corrected.has(row.id)))
}

type CreateResult = { kind: 'created' | 'already-saved'; expense: Expense } | { kind: 'conflict' }

/**
 * Safe to repeat: on a weak connection the first try can be saved without the
 * phone hearing back, so a second try with the same id returns the saved one.
 */
export async function createExpense(
  { id = randomUUID(), date, ...details }: NewExpense,
  actorId: string,
): Promise<CreateResult> {
  const { count } = await prisma.expense.createMany({
    data: { id, ...details, expenseDate: dayToColumn(date), employeeId: actorId },
    skipDuplicates: true,
  })
  const row = await prisma.expense.findUniqueOrThrow({ where: { id }, include: withPeople })
  if (count === 1) return { kind: 'created', expense: toExpenseDto(row, false) }

  const same = row.employeeId === actorId && !differences(detailsOf(row), { date, ...details }).any
  return same ? { kind: 'already-saved', expense: toExpenseDto(row, false) } : { kind: 'conflict' }
}

/** Locks the row, so two changes at once can't both start from the same old values. */
async function lockExpense(tx: Prisma.TransactionClient, id: string) {
  await tx.$queryRaw`SELECT "id" FROM "Expense" WHERE "id" = ${id} FOR UPDATE`
  return tx.expense.findUnique({ where: { id }, include: withPeople })
}

async function hasCorrections(tx: Prisma.TransactionClient, id: string): Promise<boolean> {
  return (await tx.auditLog.count({ where: { entity: ENTITY, entityId: id, action: CORRECTED } })) > 0
}

type ChangeResult = Expense | 'not-found' | 'voided'

export async function correctExpense(
  id: string,
  changes: Partial<ExpenseDetails>,
  reason: string,
  actorId: string,
): Promise<ChangeResult> {
  return prisma.$transaction(async (tx) => {
    const existing = await lockExpense(tx, id)
    if (!existing) return 'not-found'
    if (existing.status === 'VOIDED') return 'voided'

    const { any, before, after } = differences(detailsOf(existing), changes)
    if (!any) return toExpenseDto(existing, await hasCorrections(tx, id))

    const { date, ...columns } = after
    const updated = await tx.expense.update({
      where: { id },
      data: { ...columns, expenseDate: date && dayToColumn(date) },
      include: withPeople,
    })
    await writeAuditLog(tx, {
      userId: actorId,
      action: CORRECTED,
      entity: ENTITY,
      entityId: id,
      before,
      after,
      note: reason,
    })
    return toExpenseDto(updated, true)
  })
}

/** Cancels an expense. It stays in the list, but no longer counts in totals. */
export async function voidExpense(id: string, reason: string, actorId: string): Promise<ChangeResult> {
  return prisma.$transaction(async (tx) => {
    const existing = await lockExpense(tx, id)
    if (!existing) return 'not-found'
    if (existing.status === 'VOIDED') return 'voided'

    const updated = await tx.expense.update({
      where: { id },
      data: { status: 'VOIDED', voidedAt: new Date(), voidedById: actorId, voidReason: reason },
      include: withPeople,
    })
    await writeAuditLog(tx, {
      userId: actorId,
      action: VOIDED,
      entity: ENTITY,
      entityId: id,
      before: { status: existing.status },
      after: { status: updated.status },
      note: reason,
    })
    return toExpenseDto(updated, await hasCorrections(tx, id))
  })
}

/** Newest first. Undefined when the expense doesn't exist. */
export async function listCorrections(id: string): Promise<ExpenseCorrection[] | undefined> {
  const expense = await prisma.expense.findUnique({ where: { id }, select: { id: true } })
  if (!expense) return undefined

  const rows = await prisma.auditLog.findMany({
    where: { entity: ENTITY, entityId: id, action: CORRECTED },
    include: { user: { select: { name: true } } },
    orderBy: { createdAt: 'desc' },
  })
  return rows.map((row) => ({
    id: row.id,
    before: row.before as Partial<ExpenseDetails>,
    after: row.after as Partial<ExpenseDetails>,
    reason: row.note ?? '',
    changedBy: row.user.name,
    changedAt: row.createdAt.toISOString(),
  }))
}
