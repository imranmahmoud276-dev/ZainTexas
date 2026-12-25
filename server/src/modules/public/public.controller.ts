import type { Request, Response } from 'express'
import * as service from './public.service'

export async function listEvents(_req: Request, res: Response) {
  res.json(await service.listEvents())
}

export async function getEvent(req: Request<{ slugOrId: string }>, res: Response) {
  const event = await service.getEvent(req.params.slugOrId)
  if (!event) return res.status(404).json({ error: 'Event not found' })
  res.json(event)
}

export async function listPromotions(_req: Request, res: Response) {
  res.json(await service.listActivePromotions())
}
