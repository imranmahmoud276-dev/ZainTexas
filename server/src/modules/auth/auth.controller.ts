import type { Request, Response } from 'express'
import * as service from './auth.service'
import type { RegisterInput } from './auth.types'

function parseRegisterBody(raw: unknown): { data?: RegisterInput; error?: string } {
  const body = (raw ?? {}) as Record<string, unknown>
  const name = typeof body.name === 'string' ? body.name.trim() : ''
  const username = typeof body.username === 'string' ? body.username.trim().toLowerCase() : ''
  const phone = typeof body.phone === 'string' && body.phone.trim() ? body.phone.trim() : undefined
  const password = typeof body.password === 'string' ? body.password : ''

  if (name.length < 2) return { error: 'Full name is required (at least 2 characters)' }
  if (username.length < 3 || /\s/.test(username)) {
    return { error: 'Username must be at least 3 characters with no spaces' }
  }
  if (password.length < 4) return { error: 'Password must be at least 4 characters' }

  return { data: { name, username, phone, password } }
}

export async function setupStatus(_req: Request, res: Response) {
  res.json({ hasOwner: await service.hasOwner() })
}

export async function setupOwner(req: Request, res: Response) {
  const parsed = parseRegisterBody(req.body)
  if (parsed.error || !parsed.data) {
    return res.status(400).json({ error: parsed.error })
  }

  const result = await service.setupOwner(parsed.data)
  if (!result.ok) {
    if (result.reason === 'owner_exists') {
      return res.status(403).json({ error: 'Owner account already exists' })
    }
    return res.status(409).json({ error: 'Username or phone is already taken' })
  }

  res.status(201).json(result.data)
}

export async function register(req: Request, res: Response) {
  const parsed = parseRegisterBody(req.body)
  if (parsed.error || !parsed.data) {
    return res.status(400).json({ error: parsed.error })
  }

  const result = await service.registerEmployee(parsed.data)
  if (!result.ok) {
    return res.status(409).json({ error: 'Username or phone is already registered' })
  }

  res.status(201).json({
    message: 'Account request submitted. Ask the Shop Owner to approve your account.',
    user: result.user,
  })
}

export async function login(req: Request, res: Response) {
  const body = (req.body ?? {}) as Record<string, unknown>
  const rawIdentifier = body.identifier ?? body.username
  const rawPassword = body.password

  if (typeof rawIdentifier !== 'string' || !rawIdentifier.trim()) {
    return res.status(400).json({ error: 'Username or phone is required' })
  }
  if (typeof rawPassword !== 'string' || !rawPassword) {
    return res.status(400).json({ error: 'Password is required' })
  }

  const result = await service.login(rawIdentifier, rawPassword)
  if (!result.ok) {
    if (result.reason === 'pending') {
      return res.status(403).json({ error: 'Your account is waiting for Owner approval' })
    }
    if (result.reason === 'disabled') {
      return res.status(403).json({ error: 'This account has been disabled by the Owner' })
    }
    return res.status(401).json({ error: 'Invalid credentials' })
  }

  res.json(result.data)
}

export function me(req: Request, res: Response) {
  res.json({ user: req.user })
}

export function logout(_req: Request, res: Response) {
  res.json({ ok: true })
}
