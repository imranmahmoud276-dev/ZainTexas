import bcrypt from 'bcryptjs'
import type { UserStatus } from '../../generated/prisma/client'
import { prisma } from '../../shared/config/prisma'
import type { UserRowDto } from './users.types'

function toUserRowDto(u: {
  id: string
  name: string
  username: string
  phone: string | null
  role: UserRowDto['role']
  status: UserStatus
  createdAt: Date
}): UserRowDto {
  return {
    id: u.id,
    name: u.name,
    username: u.username,
    phone: u.phone,
    role: u.role,
    status: u.status,
    createdAt: u.createdAt.toISOString(),
  }
}

export async function listUsers(): Promise<UserRowDto[]> {
  const rows = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      username: true,
      phone: true,
      role: true,
      status: true,
      createdAt: true,
    },
    orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
  })
  return rows.map(toUserRowDto)
}

export async function updateUserStatus(
  targetId: string,
  nextStatus: 'ACTIVE' | 'DISABLED',
  actorId: string,
): Promise<UserRowDto | undefined> {
  const existing = await prisma.user.findUnique({ where: { id: targetId } })
  if (!existing) return undefined

  const updated = await prisma.$transaction(async (tx) => {
    const row = await tx.user.update({
      where: { id: targetId },
      data: {
        status: nextStatus,
        active: nextStatus === 'ACTIVE',
        ...(nextStatus === 'DISABLED' ? { tokenVersion: { increment: 1 } } : {}),
      },
      select: {
        id: true,
        name: true,
        username: true,
        phone: true,
        role: true,
        status: true,
        createdAt: true,
      },
    })

    await tx.auditLog.create({
      data: {
        userId: actorId,
        action: nextStatus === 'ACTIVE' ? 'USER_APPROVED' : 'USER_DISABLED',
        entity: 'User',
        entityId: targetId,
        before: { status: existing.status },
        after: { status: nextStatus },
      },
    })

    return row
  })

  return toUserRowDto(updated)
}

export async function resetUserPassword(
  targetId: string,
  newPassword: string,
  actorId: string,
): Promise<boolean> {
  const existing = await prisma.user.findUnique({ where: { id: targetId }, select: { id: true } })
  if (!existing) return false

  const passwordHash = await bcrypt.hash(newPassword, 10)
  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: targetId },
      data: {
        passwordHash,
        tokenVersion: { increment: 1 },
      },
    })
    await tx.auditLog.create({
      data: {
        userId: actorId,
        action: 'USER_PASSWORD_RESET',
        entity: 'User',
        entityId: targetId,
      },
    })
  })
  return true
}
