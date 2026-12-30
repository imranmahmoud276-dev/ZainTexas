import type { Event, Promotion } from '../../generated/prisma/client'
import { prisma } from '../../shared/config/prisma'
import type { EventsListResponse, PromotionDto, PublicEventDto } from './public.types'

const TZ = 'Africa/Addis_Ababa'

const dayFmt = new Intl.DateTimeFormat('en-US', { timeZone: TZ, day: '2-digit' })
const monthFmt = new Intl.DateTimeFormat('en-US', { timeZone: TZ, month: 'short' })
const yearFmt = new Intl.DateTimeFormat('en-US', { timeZone: TZ, year: 'numeric' })
const timeFmt = new Intl.DateTimeFormat('en-US', {
  timeZone: TZ,
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
})

function formatTimeRange(start: Date, end: Date | null): string {
  const startText = timeFmt.format(start)
  if (!end) return startText
  const endText = timeFmt.format(end)
  const startParts = startText.split(' ')
  const endParts = endText.split(' ')
  if (startParts[1] && startParts[1] === endParts[1]) {
    return `${startParts[0]}–${endParts[0]} ${endParts[1]}`
  }
  return `${startText}–${endText}`
}

function toEventDto(row: Event): PublicEventDto {
  const birr = Math.round(row.entryPrice / 100)
  return {
    id: row.slug,
    slug: row.slug,
    title: row.title,
    titleAm: row.titleAm,
    day: dayFmt.format(row.startsAt),
    month: monthFmt.format(row.startsAt).toUpperCase(),
    year: yearFmt.format(row.startsAt),
    time: formatTimeRange(row.startsAt, row.endsAt),
    entry: row.paid && row.entryPrice > 0 ? `ETB ${birr}` : 'Free entry',
    paid: row.paid,
    entryPrice: row.entryPrice,
    description: row.description,
    descriptionAm: row.descriptionAm,
    startsAt: row.startsAt.toISOString(),
    endsAt: row.endsAt?.toISOString(),
    imageUrl: row.imageUrl ?? undefined,
  }
}

function toPromotionDto(row: Promotion): PromotionDto {
  return {
    id: row.id,
    title: row.title,
    titleAm: row.titleAm,
    text: row.text,
    textAm: row.textAm,
    when: row.whenLabel,
    whenAm: row.whenLabelAm,
  }
}

export async function listEvents(): Promise<EventsListResponse> {
  const now = new Date()
  const [upcomingRows, pastRows] = await Promise.all([
    prisma.event.findMany({
      where: { active: true, startsAt: { gte: now } },
      orderBy: { startsAt: 'asc' },
    }),
    prisma.event.findMany({
      where: { active: true, startsAt: { lt: now } },
      orderBy: { startsAt: 'desc' },
    }),
  ])

  return {
    upcoming: upcomingRows.map(toEventDto),
    past: pastRows.map(toEventDto),
  }
}

export async function getEvent(slugOrId: string): Promise<PublicEventDto | undefined> {
  const row = await prisma.event.findFirst({
    where: {
      active: true,
      OR: [{ slug: slugOrId }, { id: slugOrId }],
    },
  })
  return row ? toEventDto(row) : undefined
}

export async function listActivePromotions(): Promise<PromotionDto[]> {
  const rows = await prisma.promotion.findMany({
    where: { active: true },
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
  })
  return rows.map(toPromotionDto)
}
