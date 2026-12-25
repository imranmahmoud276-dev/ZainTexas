import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { Prisma, type User } from '../../generated/prisma/client'
import { prisma } from '../../shared/config/prisma'
import { getJwtSecret, type JwtPayload } from '../../shared/middleware/auth'
import type { AuthUserDto, LoginResponseDto, RegisterInput } from './auth.types'

const TOKEN_TTL = '24h'

function signUserToken(user: Pick<User, 'id' | 'role' | 'tokenVersion'>): string {
  const payload: JwtPayload = {
    sub: user.id,
    role: user.role,
    tokenVersion: user.tokenVersion,
  }
  return jwt.sign(payload, getJwtSecret(), { expiresIn: TOKEN_TTL })
}

function toAuthUserDto(user: Pick<User, 'id' | 'name' | 'username' | 'phone' | 'role'>): AuthUserDto {
  return {
    id: user.id,
    name: user.name,
    username: user.username,
    phone: user.phone,
    role: user.role,
  }
}

export async function hasOwner(): Promise<boolean> {
  const count = await prisma.user.count({ where: { role: 'OWNER' } })
  return count > 0
}

export type LoginResult =
  | { ok: true; data: LoginResponseDto }
  | { ok: false; reason: 'invalid' | 'pending' | 'disabled' }

export async function login(identifier: string, password: string): Promise<LoginResult> {
  const cleanId = identifier.trim()
  const user = await prisma.user.findFirst({
    where: {
      OR: [{ username: { equals: cleanId, mode: 'insensitive' } }, { phone: cleanId }],
    },
  })

  if (!user) return { ok: false, reason: 'invalid' }

  const valid = await bcrypt.compare(password, user.passwordHash)
  if (!valid) return { ok: false, reason: 'invalid' }

  if (user.status === 'PENDING') return { ok: false, reason: 'pending' }
  if (user.status === 'DISABLED' || !user.active) return { ok: false, reason: 'disabled' }

  return {
    ok: true,
    data: {
      token: signUserToken(user),
      user: toAuthUserDto(user),
    },
  }
}

export async function setupOwner(input: RegisterInput): Promise<{ ok: true; data: LoginResponseDto } | { ok: false; reason: 'owner_exists' | 'duplicate' }> {
  const passwordHash = await bcrypt.hash(input.password, 10)
  try {
    const user = await prisma.$transaction(async (tx) => {
      const existingOwners = await tx.user.count({ where: { role: 'OWNER' } })
      if (existingOwners > 0) return null
      return tx.user.create({
        data: {
          name: input.name,
          username: input.username,
          phone: input.phone ?? null,
          passwordHash,
          role: 'OWNER',
          status: 'ACTIVE',
          active: true,
        },
      })
    })
    if (!user) return { ok: false, reason: 'owner_exists' }
    return {
      ok: true,
      data: {
        token: signUserToken(user),
        user: toAuthUserDto(user),
      },
    }
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      return { ok: false, reason: 'duplicate' }
    }
    throw err
  }
}

export async function registerEmployee(input: RegisterInput): Promise<{ ok: true; user: AuthUserDto } | { ok: false; reason: 'duplicate' }> {
  const passwordHash = await bcrypt.hash(input.password, 10)
  try {
    const user = await prisma.user.create({
      data: {
        name: input.name,
        username: input.username,
        phone: input.phone ?? null,
        passwordHash,
        role: 'EMPLOYEE',
        status: 'PENDING',
        active: false,
      },
    })
    return { ok: true, user: toAuthUserDto(user) }
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      return { ok: false, reason: 'duplicate' }
    }
    throw err
  }
}
