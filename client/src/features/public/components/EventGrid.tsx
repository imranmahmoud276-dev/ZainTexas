import { useNavigate } from 'react-router-dom'
import { upcomingEvents } from '../data/publicContent'
import { useLocale } from '../locale'
import { Badge, Icon } from './ui'

export default function EventGrid() {
  const { locale } = useLocale()
  const navigate = useNavigate()
  return (
    <div className="public-events-grid">
      {upcomingEvents.map((e, i) => (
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
