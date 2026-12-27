import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { setAppLanguage } from '../../../i18n'
import { fetchPublicMenu } from '../../products'
import BookDialog from '../components/site/BookDialog'
import MenuTable from '../components/site/MenuTable'
import { setPaused, systemStill, useFrame, useStill } from '../components/site/motion'
import { image } from '../components/site/pictures'
import { dayKey, load, store, type Reservation } from '../components/site/reservations'
import Shelf, { Suggestions } from '../components/site/Shelf'
import { CallLink, WalkIn, WalkThere } from '../components/site/Street'
import { Stripes, Zigzag } from '../components/site/WallPattern'
import { fetchShelf, otherBook, suggestions, type SiteBook as Book } from '../data/books'
import { HOURS_ARE_SAMPLE, hours, PHONE } from '../data/siteInfo'
import { text, type Lang } from '../data/siteText'
import favicon from '../assets/site/favicon.png'
import { useLoad } from '../useLoad'
import '../site.css'

const FONTS = 'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Noto+Sans+Ethiopic:wght@400..700&family=Noto+Serif+Ethiopic:wght@500..800&family=Young+Serif&display=swap'

/**
 * The public website, told as one visit: from the street through the door, to the shelf,
 * to the table, and back along the road to the door.
 * Menu and shelf come through fetchPublicMenu() and fetchShelf(), so moving
 * them to the database does not change this page.
 */
export default function SitePage() {
  const lang: Lang = useTranslation().i18n.language === 'am' ? 'am' : 'en'
  const { state: menuState, retry: retryMenu } = useLoad(fetchPublicMenu)
  const { state: shelfState } = useLoad(fetchShelf)
  const menu = menuState.status === 'ready' ? menuState.data : []
  // If the shelf can't be loaded, readers can still ask for any book.
  const shelf = [...(shelfState.status === 'ready' ? shelfState.data : []), otherBook]
  const [selected, setSelected] = useState<{ book: Book; from: DOMRect | null } | null>(null)
  const [reserved, setReserved] = useState<Reservation[]>(() => load('zt-reservations', []))
  const [removed, setRemoved] = useState<Reservation | null>(null)
  const still = useStill()
  const t = text[lang]

  useLayoutEffect(() => { document.documentElement.lang = lang; document.title = 'Zaintexas Coffee House | Werabe, Ethiopia' }, [lang])

  // The ZT logo in the browser tab. client/index.html (Imran) still names the starter icon.
  useLayoutEffect(() => {
    const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]') ?? document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'icon' }))
    icon.type = 'image/png'
    icon.href = favicon
  }, [])

  // Opening a link such as #menu goes to that section once the page, its data and its fonts are in place.
  useEffect(() => {
    const go = () => { const id = location.hash.slice(1); if (id && id !== 'home') document.getElementById(id)?.scrollIntoView({ behavior: 'instant' }) }
    go()
    let moved = false
    const stop = () => { moved = true }
    addEventListener('wheel', stop, { once: true, passive: true }); addEventListener('touchstart', stop, { once: true, passive: true })
    document.fonts?.ready.then(() => { if (!moved) go() })
  }, [menuState.status, shelfState.status])

  const keep = (list: Reservation[]) => { setReserved(list); store('zt-reservations', list) }
  const open = (book: Book, from: HTMLElement) => setSelected({ book, from: from.getBoundingClientRect() })
  const another = () => {
    const others = suggestions.filter(b => b.id !== selected?.book.id)
    setSelected({ book: others[Math.floor(Math.random() * others.length)], from: null })
  }
  const dayName = (key: string) => key === dayKey(0) ? t.today : key === dayKey(1) ? t.tomorrow : new Date(`${key}T12:00`).toLocaleDateString(lang === 'am' ? 'am-ET' : 'en-GB', { weekday: 'long' })
  const smsLink = (r: Reservation) => {
    const date = new Date(`${r.day}T12:00`).toLocaleDateString(lang === 'am' ? 'am-ET-u-ca-ethiopic' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
    const picked = menu.find(i => i.id === r.drink)
    const drink = picked ? lang === 'am' ? picked.nameAm : picked.name : ''
    return `sms:${PHONE}?body=${encodeURIComponent(t.sms(r.title, date, t.parts[r.part], r.name, drink))}`
  }
  const upcoming = reserved.filter(r => r.day >= dayKey(0))

  return (
    <div id="home" className={`zt-site ${still ? 'is-still' : ''}`}>
      <link rel="stylesheet" href={FONTS} />
      <a href="#bookshelf" className="skip">{t.skip}</a>
      <SiteHeader lang={lang} />

      <main>
        <WalkIn lang={lang} />
        <Stripes />
        <Shelf lang={lang} shelf={shelf} opened={selected?.book ?? null} onOpen={open}>
          {(upcoming.length > 0 || removed) && <div className="yours">
            <h3>{t.yours}</h3>
            <ul>{upcoming.map(r => <li key={r.id}>
              <p><strong>{r.title}</strong><br />{dayName(r.day)}, {t.parts[r.part]}, {r.name}</p>
              <span><a href={smsLink(r)} className="link">{t.send}</a><button type="button" className="link" onClick={() => { keep(reserved.filter(x => x.id !== r.id)); setRemoved(r) }}>{t.cancel}</button></span>
            </li>)}</ul>
            <p role="status">{removed && <>{t.cancelled} <button type="button" className="link" onClick={() => { keep([...reserved, removed]); setRemoved(null) }}>{t.undo}</button></>}</p>
          </div>}
        </Shelf>
        <Suggestions lang={lang} opened={selected?.book ?? null} onOpen={open} />
        <Zigzag />
        <MenuTable lang={lang} menu={menu} failed={menuState.status === 'error'} retry={retryMenu} />
        <WalkThere lang={lang} />
        <section id="visit" className="visit" aria-label={t.plan} data-tone="night">
          <div>
            <h2>{t.place}</h2>
            <p>{t.where}</p>
            <a href="https://www.google.com/maps/search/?api=1&query=Ethio%20telecom%20Werabe%2C%20Ethiopia" target="_blank" rel="noreferrer" className="link">{t.map}</a>
          </div>
          <div>
            <h3>{t.hours}</h3>
            {hours.map(h => <p key={h.days.en}>{h.days[lang]}<br /><strong>{h.time[lang]}</strong></p>)}
            {HOURS_ARE_SAMPLE && <p className="small">{t.sampleHours}</p>}
            <CallLink lang={lang} />
          </div>
          <div>
            <h3>{t.food}</h3>
            <p>{t.foodText}</p>
            <a href="#menu" className="link">{t.viewMenu}</a>
          </div>
        </section>
      </main>

      <footer className="foot">
        <div className="foot-row">
          <p className="foot-name" lang="en"><img src={image('zt-badge')} alt="" width="44" height="44" loading="lazy" /> Zaintexas Coffee House</p>
          {!systemStill() && <button type="button" className="link" onClick={() => setPaused(!still)}>{still ? t.play : t.pause}</button>}
          <a href="#home" className="link">{t.back}</a>
        </div>
        <p className="small">{t.credits}</p>
      </footer>

      {selected && <BookDialog key={selected.book.id} book={selected.book} from={selected.from} menu={menu} lang={lang} dayName={dayName} smsLink={smsLink}
        onSave={r => { setRemoved(null); keep([...reserved, r]) }} onAnother={another} onClose={() => setSelected(null)} />}
    </div>
  )
}

/** Takes the colour of the section under it. Steps aside while you scroll down and returns when you scroll up. */
function SiteHeader({ lang }: { lang: Lang }) {
  const t = text[lang]
  const header = useRef<HTMLElement>(null)
  const before = useRef(0)

  useEffect(() => {
    const seen = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) header.current!.dataset.tone = (e.target as HTMLElement).dataset.tone }), { rootMargin: '-36px 0px -95% 0px' })
    document.querySelectorAll('section[data-tone]').forEach(x => seen.observe(x))
    return () => seen.disconnect()
  }, [])
  useFrame(() => {
    const el = header.current, y = scrollY
    if (!el || Math.abs(y - before.current) < 6) return
    el.classList.toggle('is-away', y > before.current && y > 80)
    el.classList.toggle('is-solid', y > 80)
    before.current = y
  })

  return <header ref={header} className="site-head" data-tone="night">
    <a href="#home" aria-label="Zaintexas Coffee House" className="brand"><img src={image('zt-badge')} alt="" width="46" height="46" /><span lang="en">Zaintexas</span></a>
    <nav aria-label="Main navigation">
      <a href="#menu">{t.nav.menu}</a>
      <a href="#bookshelf">{t.nav.shelf}</a>
      <a href="#visit">{t.nav.visit}</a>
      <button type="button" lang={lang === 'en' ? 'am' : 'en'} onClick={() => setAppLanguage(lang === 'en' ? 'am' : 'en')}>{t.other}</button>
    </nav>
  </header>
}
