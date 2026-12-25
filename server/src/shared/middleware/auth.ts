import type { NextFunction, Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import type { Role } from '../../generated/prisma/client'
import { prisma } from '../config/prisma'

export interface AuthUser {
  id: string
  name: string
  username: string
  phone: string | null
  role: Role
}

export interface JwtPayload {
  sub: string
  role: Role
  tokenVersion: number
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser
    }
  }
}

export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET?.trim()
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is required')
  }
  return secret
}

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' })
  }

  const token = header.slice('Bearer '.length).trim()
  if (!token) {
    return res.status(401).json({ error: 'Authentication required' })
  }

  let payload: JwtPayload
  try {
    payload = jwt.verify(token, getJwtSecret()) as JwtPayload
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' })
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: {
      id: true,
      name: true,
      username: true,
      phone: true,
      role: true,
      status: true,
      active: true,
      tokenVersion: true,
    },
  })

  if (!user || user.status !== 'ACTIVE' || !user.active || user.tokenVersion !== payload.tokenVersion) {
    return res.status(401).json({ error: 'Session is no longer active' })
  }

  req.user = {
    id: user.id,
    name: user.name,
    username: user.username,
    phone: user.phone,
    role: user.role,
  }
  next()
}

export function requireRole(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' })
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden: insufficient permissions' })
    }
    next()
  }
}
