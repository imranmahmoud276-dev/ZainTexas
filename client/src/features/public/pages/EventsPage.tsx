import { fetchEvents } from '../api/publicApi'
import EventGrid from '../components/EventGrid'
import { ErrorCard, Icon, LoadingCard, PublicHeading } from '../components/ui'
import { useLocale } from '../locale'
import { useLoad } from '../useLoad'

export default function EventsPage() {
  const { locale } = useLocale()
  const am = locale === 'AM'
  const { state, retry } = useLoad(fetchEvents)

  return (
    <div className="public-wrap public-page">
      <div className="public-page-hero">
        <p>WHAT’S ON · ምን አለ</p>
        <h1>{am ? 'ቡና ለመጋራት፣ ምክንያቶች ለመሰብሰብ።' : 'Coffee to share, reasons to gather.'}</h1>
        <span>Community, books and music in the heart of Worabe.</span>
      </div>

      <PublicHeading kicker="COMING UP" title={am ? 'መጪ ዝግጅቶች' : 'Upcoming events'} />
      {state.status === 'loading' && <LoadingCard />}
      {state.status === 'error' && <ErrorCard title="Couldn’t load events" onRetry={retry} />}
      {state.status === 'ready' && (
        <>
          {state.data.upcoming.length === 0 ? (
            <div className="events-empty">
              <Icon name="calendar" size={28} />
              <h3>No upcoming events. Check back soon.</h3>
            </div>
          ) : (
            <EventGrid events={state.data.upcoming} />
          )}

          {state.data.past.length > 0 && (
            <section className="past-events">
              <h2>Past events · ያለፉ ዝግጅቶች</h2>
              <div>
                {state.data.past.map((e, i) => (
                  <article key={e.id}>
                    <div className={`event-photo event-photo-${i % 3}`} />
                    <b>{am ? e.titleAm : e.title}</b>
                    <small>
                      {e.day} {e.month} {e.year}
                    </small>
                  </article>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  )
}
