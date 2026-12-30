import { useNavigate } from 'react-router-dom'
import { fetchUpcomingEvents } from '../api/publicApi'
import type { PublicEvent } from '../data/publicContent'
import { useLocale } from '../locale'
import { useLoad } from '../useLoad'
import { Badge, ErrorCard, Icon, LoadingCard } from './ui'

function EventCards({ events }: { events: PublicEvent[] }) {
  const { locale } = useLocale()
  const navigate = useNavigate()

  return (
    <div className="public-events-grid">
      {events.map((e, i) => (
        <article key={e.id}>
          <div className={`event-photo event-photo-${i % 3}`}>
            <span>
              <b>{e.day}</b>
              {e.month}
            </span>
          </div>
          <div>
            <Badge tone={e.paid ? 'gold' : 'green'}>{e.entry}</Badge>
            <h3>{locale === 'AM' ? e.titleAm : e.title}</h3>
            <strong>{locale === 'AM' ? e.title : e.titleAm}</strong>
            <p>{e.time} · Texas Lounge, Worabe</p>
            <button type="button" onClick={() => navigate(`/events/${e.id}`)}>
              View details <Icon name="arrow" size={15} />
            </button>
          </div>
        </article>
      ))}
    </div>
  )
}

function LoadedEventGrid() {
  const { state, retry } = useLoad(fetchUpcomingEvents)
  if (state.status === 'loading') return <LoadingCard />
  if (state.status === 'error') return <ErrorCard title="Couldn’t load events" onRetry={retry} />
  return <EventCards events={state.data} />
}

export default function EventGrid({ events }: { events?: PublicEvent[] }) {
  if (events) return <EventCards events={events} />
  return <LoadedEventGrid />
}
