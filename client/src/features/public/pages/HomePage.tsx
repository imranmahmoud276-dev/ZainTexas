import { useNavigate } from 'react-router-dom'
import { fetchBooks } from '../../books/api/booksApi'
import { fetchPublicMenu } from '../../products'
import { Badge, BookCover, Button, Icon, PromoCarousel, PublicHeading } from '../components/ui'
import { shop } from '../data/publicContent'
import { useLocale } from '../locale'
import { useLoad } from '../useLoad'
import EventGrid from '../components/EventGrid'

const loadFeatured = () => fetchPublicMenu().then((items) => items.filter((m) => m.featured).slice(0, 4))
const loadShelf = () => fetchBooks().then((books) => books.slice(0, 4))

export default function HomePage() {
  const { locale } = useLocale()
  const am = locale === 'AM'
  const navigate = useNavigate()
  const menu = useLoad(loadFeatured)
  const shelf = useLoad(loadShelf)

  return (
    <>
      <section className="public-hero">
        <div>
          <p>{am ? 'ዎራቤ · ኢትዮጵያ' : 'WORABE · ETHIOPIA'}</p>
          <h1>{am ? 'ቴክሳስ ቡና እና ወተት ላውንጅ' : 'Texas Coffee & Dairy Lounge'}</h1>
          <em>{am ? 'ጥሩ ቡና • ትኩስ ወተት' : 'Good Coffee • Fresh Dairy'}</em>
          <span>
            {am
              ? 'በዎራቤ ልብ ውስጥ ቡና፣ ትኩስ ወተት እና መጽሐፍት የሚገናኙበት ሞቅ ያለ ቦታ።'
              : 'A warm place in the heart of Worabe where coffee, fresh dairy and good books come together.'}
          </span>
          <div>
            <Button onClick={() => navigate('/menu')}>{am ? 'ዝርዝሩን ይመልከቱ' : 'See the menu'}</Button>
            <Button variant="secondary" onClick={() => navigate('/books')}>
              {am ? 'የመጽሐፍ ማዕዘኑን ይጎብኙ' : 'Visit the Book Corner'}
            </Button>
          </div>
        </div>
        <small>SCROLL TO DISCOVER ↓</small>
      </section>

      <div className="public-wrap">
        <PromoCarousel locale={locale} />

        <section className="public-about-preview">
          <div className="editorial-photo" />
          <div>
            <p className="public-kicker">{am ? 'የእኛ ታሪክ' : 'OUR STORY'}</p>
            <h2>{am ? 'ለዎራቤ የተሰራ ላውንጅ' : 'A lounge made for Worabe'}</h2>
            <p>
              {am
                ? 'ቴክሳስ ቡና እና ወተት ላውንጅ ጥሩ ቡና፣ ትኩስ የወተት ምርቶች እና ጥሩ ውይይት የሚገናኙበት የሰፈር ቦታ ነው።'
                : 'Texas Coffee & Dairy Lounge is a neighbourhood gathering place built around carefully prepared coffee, fresh local dairy and unhurried conversation.'}
            </p>
            <button type="button" className="public-link" onClick={() => navigate('/about')}>
              {am ? 'ተጨማሪ ያንብቡ' : 'Read our story'} <Icon name="arrow" size={16} />
            </button>
          </div>
        </section>

        <PublicHeading
          kicker={am ? 'ተወዳጅ ምርጫዎች' : 'CUSTOMER FAVOURITES'}
          title={am ? 'ከዝርዝራችን' : 'From our menu'}
          action={am ? 'ሙሉ ዝርዝር' : 'View full menu'}
          onClick={() => navigate('/menu')}
        />
        {menu.state.status === 'ready' && (
          <div className="public-menu-grid">
            {menu.state.data.map((p, i) => (
              <article key={p.id}>
                <div className={`menu-photo menu-photo-${i % 4}`}>
                  <span>{p.badge === 'POPULAR' && <Badge tone="gold">{am ? 'ተወዳጅ' : 'Popular'}</Badge>}</span>
                </div>
                <div>
                  <h3>{am ? p.nameAm : p.name}</h3>
                  <strong>{am ? p.name : p.nameAm}</strong>
                  <p>{am ? p.descriptionAm : p.description}</p>
                  <b>ETB {p.price.toFixed(2)}</b>
                </div>
              </article>
            ))}
          </div>
        )}

        <PublicHeading
          kicker={am ? 'በላውንጁ ውስጥ' : 'AT THE LOUNGE'}
          title={am ? 'መጪ ዝግጅቶች' : 'Upcoming events'}
          action={am ? 'ሁሉም ዝግጅቶች' : 'All events'}
          onClick={() => navigate('/events')}
        />
        <EventGrid />

        <section className="public-book-preview">
          <div>
            <p>BOOK READING CORNER</p>
            <h2>{am ? 'አንድ ኩባያ ይያዙ፣ መጽሐፍ ይምረጡ' : 'Grab a cup, pick a book'}</h2>
            <span>
              {am
                ? 'በላውንጁ ውስጥ ለማንበብ የአማርኛ እና የእንግሊዝኛ መጽሐፍት ምርጫ።'
                : 'A hand-picked shelf of Amharic and English titles to enjoy in the lounge.'}
            </span>
            <Button variant="secondary" onClick={() => navigate('/books')}>
              {am ? 'መደርደሪያውን ያስሱ' : 'Browse the shelf'}
            </Button>
          </div>
          <div>
            {shelf.state.status === 'ready' &&
              shelf.state.data.map((b, i) => <BookCover n={i} title={b.title} author={b.author} key={b.id} />)}
          </div>
        </section>

        <section className="public-visit">
          <div>
            <p className="public-kicker">{am ? 'ይጎብኙን' : 'VISIT US'}</p>
            <h2>{am ? 'ቡናው ዝግጁ ነው' : 'The coffee is ready'}</h2>
            <div className="hours">
              {shop.hours.map((h) => (
                <p key={h.days}>
                  <span>{am ? h.daysAm : h.days}</span>
                  <b>{h.time}</b>
                </p>
              ))}
            </div>
            <p>
              {shop.address}
              <br />
              {shop.phone}
            </p>
            <Button onClick={() => window.open(shop.mapsUrl, '_blank', 'noopener')}>
              {am ? 'አቅጣጫ ያግኙ' : 'Get directions'}
            </Button>
          </div>
          <div className="map-placeholder">
            <span>WORABE</span>
            <i />
            <b>Texas Lounge</b>
            <small>Map preview</small>
          </div>
        </section>
      </div>
    </>
  )
}
