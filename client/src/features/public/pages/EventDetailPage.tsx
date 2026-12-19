import { useEffect, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { fetchEvent } from '../api/publicApi'
import { Badge, Button, ErrorCard, Icon, LoadingCard } from '../components/ui'
import type { PublicEvent } from '../data/publicContent'

const MONTHS: Record<string, string> = {
  JAN: '01',
  FEB: '02',
  MAR: '03',
  APR: '04',
  MAY: '05',
  JUN: '06',
  JUL: '07',
  AUG: '08',
  SEP: '09',
  OCT: '10',
  NOV: '11',
  DEC: '12',
}

/** Google Calendar link built from the event's date and start time (Addis Ababa time). */
function calendarUrl(e: PublicEvent) {
  const start = e.time.split('–')[0].trim() // "4:00"
  const pm = e.time.trim().endsWith('PM')
  const [h, m] = start.split(':').map(Number)
  const hour = String((pm && h < 12 ? h + 12 : h) % 24).padStart(2, '0')
  const stamp = `${e.year}${MONTHS[e.month]}${e.day}T${hour}${String(m).padStart(2, '0')}00`
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: e.title,
    dates: `${stamp}/${stamp}`,
    ctz: 'Africa/Addis_Ababa',
    location: 'Texas Coffee & Dairy Lounge, Worabe, Ethiopia',
    details: e.description,
  })
  return `https://calendar.google.com/calendar/render?${params}`
}

type DetailState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'not-found' }
  | { status: 'ready'; data: PublicEvent }

function EventDetailContent({ eventId }: { eventId: string }) {
  const navigate = useNavigate()
  const [state, setState] = useState<DetailState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    fetchEvent(eventId).then(
      (ev) => {
        if (cancelled) return
        setState(ev ? { status: 'ready', data: ev } : { status: 'not-found' })
      },
      () => !cancelled && setState({ status: 'error' }),
    )
    return () => {
      cancelled = true
    }
  }, [eventId, attempt])

  if (state.status === 'not-found') return <Navigate to="/events" replace />
  if (state.status === 'loading') {
    return (
      <div className="public-wrap public-page">
        <LoadingCard />
      </div>
    )
  }
  if (state.status === 'error') {
    return (
      <div className="public-wrap public-page">
        <ErrorCard
          title="Couldn’t load event"
          onRetry={() => {
            setState({ status: 'loading' })
            setAttempt((a) => a + 1)
          }}
        />
      </div>
    )
  }

  const e = state.data

  const share = () => {
    const url = window.location.href
    if (navigator.share) navigator.share({ title: e.title, url }).catch(() => {})
    else navigator.clipboard?.writeText(url)
  }

  return (
    <div className="public-wrap public-page">
      <button type="button" className="back public-back" onClick={() => navigate('/events')}>
        ← All events
      </button>
      <div className="public-event-detail">
        <div className="event-cover event-photo-0">
          <span>
            <b>{e.day}</b>
            {e.month}
          </span>
        </div>
        <article>
          <Badge tone={e.paid ? 'gold' : 'green'}>{e.entry}</Badge>
          <h1>{e.title}</h1>
          <h2>{e.titleAm}</h2>
          <div className="event-meta">
            <p>
              <Icon name="calendar" />
              <span>
                <b>
                  {e.day} {e.month} {e.year}
                </b>
                {e.time}
              </span>
            </p>
            <p>
              <Icon name="coffee" />
              <span>
                <b>Texas Coffee & Dairy Lounge</b>Worabe, Ethiopia
              </span>
            </p>
          </div>
          <p>{e.description}</p>
          <p className="amharic-desc">{e.descriptionAm}</p>
          <div className="quick">
            <Button icon="calendar" onClick={() => window.open(calendarUrl(e), '_blank', 'noopener')}>
              Add to calendar
            </Button>
            <Button variant="secondary" onClick={share}>
              Share
            </Button>
          </div>
        </article>
      </div>
    </div>
  )
}

export default function EventDetailPage() {
  const { eventId } = useParams()
  if (!eventId) return <Navigate to="/events" replace />
  return <EventDetailContent key={eventId} eventId={eventId} />
}
