import type { Prisma, PrismaClient } from '../../generated/prisma/client'

type DbClient = PrismaClient | Prisma.TransactionClient

export interface AuditLogInput {
  userId: string
  action: string
  entity: string
  entityId: string
  before?: Prisma.InputJsonValue
  after?: Prisma.InputJsonValue
  note?: string
}

/** Records an immutable audit trail entry using either prisma or an active transaction. */
export async function writeAuditLog(db: DbClient, input: AuditLogInput) {
  return db.auditLog.create({
    data: {
      userId: input.userId,
      action: input.action,
      entity: input.entity,
      entityId: input.entityId,
      ...(input.before !== undefined ? { before: input.before } : {}),
      ...(input.after !== undefined ? { after: input.after } : {}),
      ...(input.note !== undefined ? { note: input.note } : {}),
    },
  })
}
