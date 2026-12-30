export interface PublicEventDto {
  id: string
  slug: string
  title: string
  titleAm: string
  day: string
  month: string
  year: string
  time: string
  entry: string
  paid: boolean
  entryPrice: number
  description: string
  descriptionAm: string
  startsAt: string
  endsAt?: string
  imageUrl?: string
}

export interface EventsListResponse {
  upcoming: PublicEventDto[]
  past: PublicEventDto[]
}

export interface PromotionDto {
  id: string
  title: string
  titleAm: string
  text: string
  textAm: string
  when: string
  whenAm: string
}
