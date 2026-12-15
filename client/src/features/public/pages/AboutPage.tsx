import { BookCover, Button, Icon } from '../components/ui'
import { shop } from '../data/publicContent'
import { useLocale } from '../locale'

export default function AboutPage() {
  const { locale } = useLocale()
  return (
    <div className="public-wrap public-page">
      <div className="about-title">
        <p>OUR STORY · የእኛ ታሪክ</p>
        <h1>
          {locale === 'AM' ? 'በዎራቤ ልብ ውስጥ ለመገናኘት የተሰራ ቦታ።' : 'A place to meet, made in the heart of Worabe.'}
        </h1>
      </div>

      <section className="about-story">
        <div className="about-image-main" />
        <div>
          <h2>Texas Coffee & Dairy Lounge</h2>
          <p>
            We opened Texas Lounge to create the kind of place we wanted in our own town: warm, easy-going and grounded
            in good ingredients. Our coffee is prepared with care, our dairy is fresh, and our doors are open for
            conversation.
          </p>
          <p className="amharic-desc">
            ቴክሳስ ላውንጅን በከተማችን ውስጥ የምንፈልገውን አይነት ቦታ ለመፍጠር ከፈትን፤ ሞቅ ያለ፣ ምቹ እና በጥሩ ግብዓቶች ላይ የተመሰረተ።
          </p>
          <div className="about-values">
            <span>
              <Icon name="coffee" />
              <b>Craft coffee</b>
            </span>
            <span>
              <Icon name="box" />
              <b>Fresh dairy</b>
            </span>
            <span>
              <Icon name="book" />
              <b>Books & ideas</b>
            </span>
          </div>
        </div>
      </section>

      <section className="about-gallery">
        <div />
        <div />
        <div />
      </section>

      <section className="about-book">
        <div>
          <p>MORE THAN A CAFÉ</p>
          <h2>A corner for curious minds</h2>
          <span>
            Our reading shelf brings together Ethiopian classics, contemporary fiction and ideas from around the
            world—available to everyone who visits.
          </span>
        </div>
        <BookCover n={5} title="Fikir Eske Mekabir" author="Haddis Alemayehu" />
        <BookCover n={2} title="Dertogada" author="Yismake Worku" />
      </section>

      <section className="about-contact">
        <div>
          <h2>Come and stay a while.</h2>
          <p>
            {shop.address}
            <br />
            {shop.phone}
          </p>
        </div>
        <div className="hours">
          {shop.hours.map((h) => (
            <p key={h.days}>
              <span>{h.days}</span>
              <b>{h.time}</b>
            </p>
          ))}
        </div>
        <Button onClick={() => window.open(shop.mapsUrl, '_blank', 'noopener')}>Get directions</Button>
      </section>
    </div>
  )
}
