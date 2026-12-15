import EventGrid from '../components/EventGrid'
import { Icon, PublicHeading } from '../components/ui'
import { pastEvents, upcomingEvents } from '../data/publicContent'
import { useLocale } from '../locale'

export default function EventsPage() {
  const { locale } = useLocale()
  const am = locale === 'AM'
  return (
    <div className="public-wrap public-page">
      <div className="public-page-hero">
        <p>WHAT’S ON · ምን አለ</p>
        <h1>{am ? 'ቡና ለመጋራት፣ ምክንያቶች ለመሰብሰብ።' : 'Coffee to share, reasons to gather.'}</h1>
        <span>Community, books and music in the heart of Worabe.</span>
      </div>

      <PublicHeading kicker="COMING UP" title={am ? 'መጪ ዝግጅቶች' : 'Upcoming events'} />
      {upcomingEvents.length === 0 ? (
        <div className="events-empty">
          <Icon name="calendar" size={28} />
          <h3>No upcoming events. Check back soon.</h3>
        </div>
      ) : (
        <EventGrid />
      )}

      {pastEvents.length > 0 && (
        <section className="past-events">
          <h2>Past events · ያለፉ ዝግጅቶች</h2>
          <div>
            {pastEvents.map((e) => (
              <article key={e.id}>
                <div className={`event-photo event-photo-${e.photo}`} />
                <b>{e.title}</b>
                <small>{e.date}</small>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
