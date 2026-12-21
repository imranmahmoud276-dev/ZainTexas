import type { Request, Response } from 'express'
import * as service from './users.service'

export async function list(_req: Request, res: Response) {
  res.json(await service.listUsers())
}

export async function updateStatus(req: Request<{ id: string }>, res: Response) {
  const body = (req.body ?? {}) as Record<string, unknown>
  const status = body.status

  if (status !== 'ACTIVE' && status !== 'DISABLED') {
    return res.status(400).json({ error: 'status must be ACTIVE or DISABLED' })
  }

  if (req.params.id === req.user?.id && status === 'DISABLED') {
    return res.status(400).json({ error: 'You cannot disable your own account' })
  }

  const updated = await service.updateUserStatus(req.params.id, status, req.user!.id)
  if (!updated) return res.status(404).json({ error: 'User not found' })
  res.json(updated)
}

export async function resetPassword(req: Request<{ id: string }>, res: Response) {
  const body = (req.body ?? {}) as Record<string, unknown>
  const password = body.password

  if (typeof password !== 'string' || password.length < 4) {
    return res.status(400).json({ error: 'New password must be at least 4 characters' })
  }

  const ok = await service.resetUserPassword(req.params.id, password, req.user!.id)
  if (!ok) return res.status(404).json({ error: 'User not found' })
  res.json({ ok: true })
}
