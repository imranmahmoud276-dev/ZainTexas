import type { Request, Response } from 'express'
import { getAddisDateString, getAddisDayRange } from '../../shared'
import * as service from './expenses.service'
import type { ExpenseCategory, ExpenseDetails, PaymentMethod } from './expenses.types'

const CATEGORIES: ExpenseCategory[] = ['RENT', 'SALARIES', 'MILK', 'SUPPLIES', 'REPAIRS', 'UTILITIES', 'OTHER']
const METHODS: PaymentMethod[] = ['CASH', 'TELEBIRR', 'BANK']
/** 10,000,000 ETB. Catches typing mistakes and stays inside the database's integer range. */
const MAX_AMOUNT_SANTIM = 1_000_000_000
const MAX_TEXT = 500
const EARLIEST_DATE = '2020-01-01'
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/

type Body = Record<string, unknown>

/** A real calendar day written as YYYY-MM-DD (so not 2026-02-30). */
function isDate(v: unknown): v is string {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false
  const { start } = getAddisDayRange(v)
  return !Number.isNaN(start.getTime()) && getAddisDateString(start) === v
}

/** Validates a body. With partial=true, only the fields present are checked. */
function parseDetails(body: Body, partial: boolean): { data: Partial<ExpenseDetails>; errors: string[] } {
  const errors: string[] = []
  const data: Partial<ExpenseDetails> = {}
  const given = (key: keyof ExpenseDetails) => !partial || body[key] !== undefined

  if (given('category')) {
    if (!CATEGORIES.includes(body.category as ExpenseCategory)) {
      errors.push(`category must be one of ${CATEGORIES.join(', ')}`)
    } else data.category = body.category as ExpenseCategory
  }

  if (given('description')) {
    const v = body.description
    if (typeof v !== 'string' || !v.trim()) errors.push('description is required')
    else if (v.trim().length > MAX_TEXT) errors.push(`description can be up to ${MAX_TEXT} characters`)
    else data.description = v.trim()
  }

  if (given('amountSantim')) {
    const amount = body.amountSantim as number
    if (!Number.isInteger(amount) || amount <= 0 || amount > MAX_AMOUNT_SANTIM) {
      errors.push(`amountSantim must be a whole number of santim from 1 to ${MAX_AMOUNT_SANTIM}`)
    } else data.amountSantim = amount
  }

  if (given('paymentMethod')) {
    if (!METHODS.includes(body.paymentMethod as PaymentMethod)) {
      errors.push(`paymentMethod must be one of ${METHODS.join(', ')}`)
    } else data.paymentMethod = body.paymentMethod as PaymentMethod
  }

  if (given('date')) {
    const v = body.date
    if (!isDate(v)) errors.push('date must be a day written as YYYY-MM-DD')
    else if (v < EARLIEST_DATE) errors.push(`date can't be before ${EARLIEST_DATE}`)
    else if (v > getAddisDateString()) errors.push("date can't be in the future")
    else data.date = v
  }

  return { data, errors }
}

/** The owner gets every expense; an employee gets only the ones they recorded. */
export async function list(req: Request, res: Response) {
  const { from, to, category } = req.query
  const errors: string[] = []
  if (from !== undefined && !isDate(from)) errors.push('from must be a day written as YYYY-MM-DD')
  if (to !== undefined && !isDate(to)) errors.push('to must be a day written as YYYY-MM-DD')
  if (category !== undefined && !CATEGORIES.includes(category as ExpenseCategory)) {
    errors.push(`category must be one of ${CATEGORIES.join(', ')}`)
  }
  if (errors.length) return res.status(400).json({ errors })

  const user = req.user!
  res.json(
    await service.listExpenses({
      from: from as string | undefined,
      to: to as string | undefined,
      category: category as ExpenseCategory | undefined,
      employeeId: user.role === 'OWNER' ? undefined : user.id,
    }),
  )
}

export async function create(req: Request, res: Response) {
  const body: Body = req.body ?? {}
  const { data, errors } = parseDetails(body, false)
  if (body.id !== undefined && (typeof body.id !== 'string' || !UUID.test(body.id))) {
    errors.push('id must be a lowercase UUID')
  }
  if (errors.length) return res.status(400).json({ errors })

  const result = await service.createExpense(
    { ...(data as ExpenseDetails), id: body.id as string | undefined },
    req.user!.id,
  )
  if (result.kind === 'conflict') {
    return res.status(409).json({ error: 'This expense was already saved with other details' })
  }
  res.status(result.kind === 'created' ? 201 : 200).json(result.expense)
}

/**
 * Two uses, both with a reason:
 * - correct: { reason, ...the fields that change }
 * - cancel:  { reason, status: 'VOIDED' }
 */
export async function update(req: Request<{ id: string }>, res: Response) {
  const body: Body = req.body ?? {}
  const { data, errors } = parseDetails(body, true)
  const reason = typeof body.reason === 'string' ? body.reason.trim() : ''
  if (!reason) errors.push('reason is required')
  else if (reason.length > MAX_TEXT) errors.push(`reason can be up to ${MAX_TEXT} characters`)

  const voiding = body.status !== undefined
  const correcting = Object.keys(data).length > 0
  if (voiding && body.status !== 'VOIDED') errors.push('status can only be set to VOIDED')
  if (voiding && correcting) errors.push('correct or void an expense, not both at once')
  if (!voiding && !correcting && !errors.length) errors.push('nothing to change')
  if (errors.length) return res.status(400).json({ errors })

  const { id } = req.params
  const actorId = req.user!.id
  const result = voiding
    ? await service.voidExpense(id, reason, actorId)
    : await service.correctExpense(id, data, reason, actorId)

  if (result === 'not-found') return res.status(404).json({ error: 'Expense not found' })
  if (result === 'voided') return res.status(409).json({ error: 'This expense was already cancelled' })
  res.json(result)
}

export async function history(req: Request<{ id: string }>, res: Response) {
  const corrections = await service.listCorrections(req.params.id)
  if (!corrections) return res.status(404).json({ error: 'Expense not found' })
  res.json(corrections)
}
