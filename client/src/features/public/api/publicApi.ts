import axios from 'axios'
import { api } from '../../../shared/api/http'
import type { Promotion, PublicEvent } from '../data/publicContent'

export interface EventsListResponse {
  upcoming: PublicEvent[]
  past: PublicEvent[]
}

export async function fetchEvents(): Promise<EventsListResponse> {
  const { data } = await api.get<EventsListResponse>('/events')
  return data
}

export async function fetchUpcomingEvents(): Promise<PublicEvent[]> {
  const { upcoming } = await fetchEvents()
  return upcoming
}

export async function fetchEvent(slugOrId: string): Promise<PublicEvent | undefined> {
  try {
    const { data } = await api.get<PublicEvent>(`/events/${encodeURIComponent(slugOrId)}`)
    return data
  } catch (err) {
    if (axios.isAxiosError(err) && err.response?.status === 404) {
      return undefined
    }
    throw err
  }
}

export async function fetchActivePromotions(): Promise<Promotion[]> {
  const { data } = await api.get<Promotion[]>('/promotions/active')
  return data
}
