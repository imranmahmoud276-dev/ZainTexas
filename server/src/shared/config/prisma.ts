import { PrismaPg } from '@prisma/adapter-pg'
import pg from 'pg'
import { PrismaClient } from '../../generated/prisma/client'

const connectionString = process.env.DATABASE_URL
if (!connectionString) {
  throw new Error('DATABASE_URL environment variable is required')
}

export const pool = new pg.Pool({
  connectionString,
  max: 10,
})

const adapter = new PrismaPg(pool)

export const prisma = new PrismaClient({ adapter })
