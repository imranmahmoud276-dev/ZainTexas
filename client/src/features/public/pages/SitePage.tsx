import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { setAppLanguage } from '../../../i18n'
import { fetchPublicMenu, MENU_IS_SAMPLE, type MenuItem, type ProductCategory } from '../../products'
import { fetchShelf, otherBook, suggestions, type SiteBook as Book } from '../data/books'
import { HOURS_ARE_SAMPLE, hours, PHONE, PHONE_TEXT } from '../data/siteInfo'
import favicon from '../assets/site/favicon.png'
import { both, text, type Both, type Lang } from '../data/siteText'
import { useLoad } from '../useLoad'
import '../site.css'

type IconName = 'cup' | 'book' | 'pin' | 'arrow' | 'down' | 'spark' | 'clock' | 'close' | 'phone'

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    cup: <><path d="M4 7h13v5a6.5 6.5 0 0 1-13 0V7Zm13 1h2.5a2.5 2.5 0 0 1 0 5H17M3 21h16M8 4V2m5 2V2"/></>,
    book: <path d="M12 5v16m0-16C9 3 5 3 2 4v15c3-1 7-1 10 2 3-3 7-3 10-2V4c-3-1-7-1-10 1Z"/>,
    pin: <><path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
    arrow: <path d="M3 12h17m-6-6 6 6-6 6"/>,
    down: <path d="M12 3v17m-6-6 6 6 6-6"/>,
    spark: <path d="M12 1c0 7-4 11-11 11 7 0 11 4 11 11 0-7 4-11 11-11-7 0-11-4-11-11Z" fill="currentColor" stroke="none"/>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    close: <path d="m6 6 12 12M18 6 6 18"/>,
    phone: <path d="M5 3h4l2 5-2.5 1.8a13 13 0 0 0 5.7 5.7L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z"/>,
  }
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">{paths[name]}</svg>
}

const FONTS = 'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400..600&family=Noto+Sans+Ethiopic:wght@400..700&family=Noto+Serif+Ethiopic:wght@400..600&display=swap'

const files = import.meta.glob<string>('../assets/site/*.webp', { eager: true, query: '?url', import: 'default' })
/** A photo from assets/site by name, or a full link (book covers saved by the owner). */
const image = (name: string) => files[`../assets/site/${name}.webp`] ?? name

const categories: { id: ProductCategory; name: Both }[] = [
  { id: 'HOT_DRINKS', name: both('Coffee', 'ቡና') },
  { id: 'DAIRY', name: both('Milk & Yogurt', 'ወተትና እርጎ') },
  { id: 'BOTTLED', name: both('Cold Drinks', 'ቀዝቃዛ መጠጦች') },
  { id: 'SNACKS', name: both('Bakery', 'ኬክና ዳቦ') },
]
const itemName = (item: MenuItem, lang: Lang) => lang === 'am' ? item.nameAm : item.name

const eyebrow = 'text-sm font-semibold uppercase tracking-[.14em] [:lang(am)_&]:tracking-normal'
const button = 'inline-flex min-h-12 items-center justify-center gap-4 px-5 text-[15px] font-semibold transition-colors'
const gutters = 'px-5 sm:px-9 lg:px-[5.6%]'
const field = 'mt-1.5 min-h-12 w-full border border-[#a98d73] bg-white/60 px-3 text-base font-normal'

function Photo({ name, alt, className = '', eager }: { name: string; alt: string; className?: string; eager?: boolean }) {
  return <img src={image(name)} alt={alt} className={`${className} object-cover`} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} />
}

function BookArt({ symbol }: { symbol: string }) {
  return <svg aria-hidden="true" className="mx-auto h-14 w-14 sm:h-19 sm:w-19" viewBox="0 0 80 80" fill="none" stroke="currentColor" strokeWidth="1.1">
    <circle cx="40" cy="40" r="36" strokeDasharray="1 3" />
    {symbol === 'garden' && <><path d="M40 65V21m0 33C23 54 18 43 18 36c15 0 22 8 22 18Zm0 2c16 0 22-10 22-18-13 0-22 6-22 18ZM40 37c-12-5-14-13-11-20 10 3 12 12 11 20Zm0 4c0-11 4-19 13-21 1 9-4 17-13 21Z"/><path d="M28 63h24"/></>}
    {symbol === 'letter' && <><rect x="18" y="26" width="44" height="29" rx="2"/><path d="m19 28 21 17 21-17M19 54l14-14m28 14L47 40"/><circle cx="40" cy="43" r="4" fill="currentColor"/></>}
    {symbol === 'star' && <><path d="M40 12c0 18 10 28 28 28-18 0-28 10-28 28 0-18-10-28-28-28 18 0 28-10 28-28Z"/><path d="M40 25v30M25 40h30M23 23l7 7m20 20 7 7m0-34-7 7M30 50l-7 7"/></>}
    {symbol === 'window' && <><path d="M24 61V34a16 16 0 0 1 32 0v27Zm16-43v43M24 40h32M19 63h42"/><path d="M29 35a11 11 0 0 1 22 0m-21 11h5v8h-5zm15 0h5v8h-5z"/></>}
  </svg>
}

type Reservation = { id: number; title: string; day: string; part: number; drink: string; name: string }
const load = <T,>(key: string, fallback: T): T => { try { return JSON.parse(localStorage.getItem(key)!) ?? fallback } catch { return fallback } }
const store = (key: string, value: unknown) => { try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* private mode: keep for this visit only */ } }

const dayKey = (offset: number) => { const d = new Date(); d.setDate(d.getDate() + offset); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
const partEnds = [12, 18, 24] // morning, afternoon, evening
const partOpen = (offset: number, part: number) => offset > 0 || new Date().getHours() < partEnds[part] - 1

/** Shows its children with a short staggered rise the first time they are scrolled to. */
function useReveal(lang: Lang, ready: string) {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const seen = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('reveal-in'); seen.unobserve(e.target) } }), { threshold: .12 })
    document.querySelectorAll('.reveal:not(.reveal-in)').forEach(x => { x.classList.add('reveal-on'); seen.observe(x) })
    return () => seen.disconnect()
  }, [lang, ready])
}

/**
 * The public website: one page, with links such as /#menu to its sections.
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
  const [selected, setSelected] = useState<Book | null>(null)
  const [reserved, setReserved] = useState<Reservation[]>(() => load('zt-reservations', []))
  const [removed, setRemoved] = useState<Reservation | null>(null)
  const lastPick = useRef<Book | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const t = text[lang]
  useReveal(lang, `${menuState.status} ${shelfState.status}`)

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

  useEffect(() => { if (selected && !dialog.current?.open) dialog.current?.showModal() }, [selected])

  const keep = (list: Reservation[]) => { setReserved(list); store('zt-reservations', list) }
  const title = (b: Book) => b.title ?? t.other_
  const openBook = (book: Book) => { lastPick.current = book; setSelected(book) }
  function surpriseMe() {
    const options = [...shelf.filter(book => book.title), ...suggestions].filter(book => book !== lastPick.current)
    openBook(options[Math.floor(Math.random() * options.length)])
  }
  const dayName = (key: string) => key === dayKey(0) ? t.today : key === dayKey(1) ? t.tomorrow : new Date(`${key}T12:00`).toLocaleDateString(lang === 'am' ? 'am-ET' : 'en-GB', { weekday: 'long' })
  const smsLink = (r: Reservation) => {
    const date = new Date(`${r.day}T12:00`).toLocaleDateString(lang === 'am' ? 'am-ET-u-ca-ethiopic' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
    const picked = menu.find(i => i.id === r.drink)
    const drink = picked ? itemName(picked, lang) : ''
    return `sms:${PHONE}?body=${encodeURIComponent(t.sms(r.title, date, t.parts[r.part], r.name, drink))}`
  }
  const upcoming = reserved.filter(r => r.day >= dayKey(0))

  const card = (book: Book, i: number) => <li key={book.id} style={{ '--i': i } as React.CSSProperties}>
    <button type="button" onClick={() => openBook(book)} aria-haspopup="dialog" className="group flex h-full w-full cursor-pointer flex-col items-start text-left text-(--zt-forest)">
      <span className="relative flex aspect-[1.2] w-full items-center justify-center overflow-hidden border-l-5 border-black/25 bg-grain transition-colors" style={{ backgroundColor: book.color, color: book.ink }}>
        {book.title === null
          ? <Photo name={book.photo!} alt="" className="absolute inset-0 h-full w-full transition-transform duration-500 group-hover:scale-105" />
          : <><span className="pointer-events-none absolute inset-2 border border-current opacity-60" />
            {book.photo
              ? <img src={image(book.photo)} alt="" loading="lazy" className="h-[74%] w-auto shadow-[0_8px_18px_#0008] transition-transform group-hover:scale-106 group-hover:-rotate-2" />
              : <span className="transition-transform group-hover:scale-110"><BookArt symbol={book.symbol!} /></span>}</>}
      </span>
      <span lang={book.am ? 'am' : book.title ? 'en' : lang} className="mt-3 flex w-full items-start justify-between gap-2 font-display text-[clamp(1.2rem,2.15vw,2rem)] leading-none group-hover:underline [&:lang(am)]:text-[clamp(1.05rem,1.6vw,1.5rem)] [&:lang(am)]:leading-snug">{title(book)}<span className="pt-0.5"><Icon name="arrow" size={16} /></span></span>
      <span className="mt-1 text-sm leading-snug text-[#4d543e]">{book.title ? book.author[lang] : t.otherBy}</span>
      {book.photo && <span className="mt-2 text-sm font-semibold text-(--zt-tomato) underline underline-offset-4">{t.reserve}</span>}
    </button>
  </li>

  const contact = <a href={`tel:${PHONE}`} className="inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold underline underline-offset-4"><Icon name="phone" size={16} /> {t.call} {PHONE_TEXT}</a>

  return (
    <div id="home" className="zt-site min-h-screen bg-(--zt-paper) text-(--zt-ink)">
      <link rel="stylesheet" href={FONTS} />
      <a href="#main" className="sr-only z-50 bg-(--zt-paper) p-3 focus:not-sr-only focus:fixed focus:left-3 focus:top-3">{t.skip}</a>
      <header className={`${gutters} mx-auto flex min-h-18 max-w-[1760px] flex-wrap items-center justify-between gap-x-4 gap-y-0 py-2 text-(--zt-forest) sm:flex-nowrap`}>
        <a href="#home" aria-label="Zaintexas Coffee House" className="flex min-h-12 w-fit items-center gap-2.5">
          <img src={image('zt-badge')} alt="" width="46" height="46" className="size-11.5" />
          <span className="font-display pt-1 text-[2.3rem] leading-none font-medium tracking-[-.055em] sm:text-[2.55rem]" lang="en">Zaintexas</span>
          <span aria-hidden="true" className="ml-2 hidden border-l border-[#a4a88f] pl-3 text-sm leading-tight font-medium tracking-[.025em] lg:block">{t.tag[0]}<br />{t.tag[1]}</span>
        </a>
        <nav aria-label="Main navigation" className="flex min-w-0 flex-wrap items-center gap-x-4 sm:gap-x-7">
          <a href="#menu" className="flex min-h-11 items-center text-sm font-semibold underline-offset-5 hover:underline sm:text-[15px]">{t.nav.menu}</a>
          <a href="#bookshelf" className="flex min-h-11 items-center text-sm font-semibold underline-offset-5 hover:underline sm:text-[15px]">{t.nav.shelf}</a>
          <a href="#visit" className="flex min-h-11 items-center gap-2 text-sm font-semibold underline-offset-5 hover:underline sm:border sm:border-(--zt-forest) sm:px-4 sm:text-[15px]">{t.nav.visit} <span className="hidden sm:inline"><Icon name="arrow" size={16} /></span></a>
          <button type="button" lang={lang === 'en' ? 'am' : 'en'} onClick={() => setAppLanguage(lang === 'en' ? 'am' : 'en')} className="flex min-h-11 cursor-pointer items-center text-sm font-semibold text-(--zt-tomato) underline underline-offset-5 sm:text-[15px]">{t.other}</button>
        </nav>
      </header>

      <main id="main">
        <section aria-labelledby="hero-heading" className="relative isolate flex min-h-[485px] items-end overflow-hidden bg-[#1c1811] text-(--zt-paper) md:min-h-[clamp(520px,42vw,680px)]">
          <div className="absolute inset-y-0 right-0 -z-30 w-full md:w-[59%]"><Photo eager name="zt-room" alt={t.heroAlt} className="hero-room h-full w-full object-[20%_40%] md:object-[50%_58%]" /></div>
          <div aria-hidden="true" className="absolute inset-0 -z-30 hidden bg-[linear-gradient(90deg,#1c1811_41%,transparent_58%)] md:block" />
          <div aria-hidden="true" className="hero-door absolute inset-0 -z-20 overflow-hidden bg-[#1c1811]"><img src={image('zt-front')} alt="" className="h-auto min-h-full w-full object-cover object-[45%_0]" /></div>
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,#19180de8,rgba(24,22,13,.55)_42%,transparent_66%),linear-gradient(0deg,rgba(22,18,11,.57),transparent_79%)]" />
          <div className={`${gutters} hero-text mx-auto w-full max-w-[1760px] pt-20 pb-10 sm:pb-16 lg:pb-19`}>
            <p className={`${eyebrow} flex items-center gap-3 text-[#f5e2af]`}><span className="h-px w-7 shrink-0 bg-current" /> {t.eyebrow}</p>
            <h1 id="hero-heading" className="mt-5 max-w-[850px] font-display text-[clamp(3.15rem,7.3vw,8.3rem)] leading-[.86] font-medium tracking-[-.052em] am-big">{t.h1[0]}<br /><em className="font-normal">{t.h1[1]}</em></h1>
            <p className="mt-5 max-w-[390px] text-base leading-relaxed text-[#fff7e6] sm:text-lg">{t.intro}</p>
            <div className="mt-6 flex flex-wrap items-center gap-4 sm:gap-6">
              <a href="#menu" className={`${button} bg-[#ead6a4] text-[#29291b] hover:bg-[#fff0cc]`}>{t.explore} <Icon name="arrow" size={18} /></a>
              <a href="#visit" className="flex min-h-12 items-center text-[15px] font-semibold text-(--zt-paper) underline decoration-[#e7d5b2] underline-offset-5 hover:text-[#f5dda2]">{t.plan}</a>
            </div>
          </div>
        </section>

        <section id="visit" aria-label={t.plan} className={`${gutters} border-b border-[#cbc7b5] bg-[#e9e8da] text-(--zt-forest)`}>
          <div className="mx-auto grid max-w-[1540px] divide-y divide-[#c4c6b5] md:grid-cols-3 md:divide-x md:divide-y-0">
            <div className="flex gap-3 py-5 md:py-7 md:pr-7"><Icon name="pin" size={22} /><div><h2 className={eyebrow}>{t.find}</h2><p className="mt-2 font-display text-[1.65rem] leading-none [&:lang(am)]:leading-snug">{t.place}</p><p className="mt-2 text-[15px] leading-6">{t.where}</p><a href="https://www.google.com/maps/search/?api=1&query=Ethio%20telecom%20Werabe%2C%20Ethiopia" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline underline-offset-4">{t.map} <Icon name="arrow" size={15} /></a></div></div>
            <div className="flex gap-3 py-5 md:px-7 md:py-7 lg:px-9"><Icon name="clock" size={22} /><div><h2 className={eyebrow}>{t.hours}</h2>{hours.map(h => <p key={h.days.en} className="mt-2 text-[15px] leading-6">{h.days[lang]}<br /><strong className="font-semibold">{h.time[lang]}</strong></p>)}{HOURS_ARE_SAMPLE && <p className="mt-2 text-sm leading-6">{t.sampleHours}</p>}{contact}</div></div>
            <div className="flex gap-3 py-5 md:px-7 md:py-7 lg:px-9"><Icon name="cup" size={22} /><div><h2 className={eyebrow}>{t.food}</h2><p className="mt-2 text-[15px]">{t.foodText}</p><a href="#menu" className="inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold underline underline-offset-4">{t.viewMenu} <Icon name="arrow" size={15} /></a></div></div>
          </div>
        </section>

        <section id="bookshelf" aria-labelledby="shelf-heading" className={`${gutters} py-13 sm:py-18 lg:py-22`}>
          <div className="mx-auto max-w-[1300px]">
            <div className="grid items-center gap-7 md:grid-cols-[1.1fr_1fr] md:gap-12 lg:gap-20">
              <figure className="reveal">
                <div className="overflow-hidden"><Photo name="zt-shelf" alt={t.shelfAlt} className="push aspect-[1.28] w-full" /></div>
                <figcaption className="mt-2 text-sm text-[#555b45]">{t.caption}</figcaption>
              </figure>
              <div className="reveal pb-3">
                <p className={`${eyebrow} flex items-center gap-2 text-(--zt-tomato)`}><Icon name="book" size={19} /> {t.shelfTag}</p>
                <h2 id="shelf-heading" className="mt-4 font-display text-[clamp(2.9rem,5.5vw,6rem)] leading-[.9] font-medium tracking-[-.05em] am-mid">{t.shelfH[0]}<br /><em className="font-normal">{t.shelfH[1]}</em></h2>
                <p className="mt-5 max-w-md text-base leading-7 sm:text-lg">{t.shelfText}</p>
                <a href="#reading-list" className={`${button} mt-6 border border-(--zt-forest) text-(--zt-forest) hover:bg-(--zt-forest) hover:text-(--zt-paper)`}>{t.toList} <Icon name="down" size={17} /></a>
              </div>
            </div>

            <div id="reading-list" className="mt-12 scroll-mt-6 border-t border-[#a8aa91] pt-5 sm:mt-16">
              {(upcoming.length > 0 || removed) && <div className="mb-9" id="your-books">
                <h3 className="font-display text-3xl text-(--zt-forest) sm:text-4xl">{t.yours}</h3>
                <ul className="mt-3 border-t border-[#bec0aa]">
                  {upcoming.map(r => <li key={r.id} className="flex flex-wrap items-center justify-between gap-x-6 border-b border-[#bec0aa] py-3">
                    <p className="min-w-0"><strong className="font-display text-xl font-medium">{r.title}</strong><br /><span className="text-sm">{dayName(r.day)}, {t.parts[r.part]} · {r.name}</span></p>
                    <span className="flex gap-6 text-sm font-semibold text-(--zt-tomato)"><a href={smsLink(r)} className="inline-flex min-h-11 items-center underline underline-offset-4">{t.send}</a><button type="button" className="min-h-11 cursor-pointer underline underline-offset-4" onClick={() => { keep(reserved.filter(x => x.id !== r.id)); setRemoved(r) }}>{t.cancel}</button></span>
                  </li>)}
                </ul>
                <p role="status" className="text-sm">{removed && <>{t.cancelled} <button type="button" className="min-h-11 cursor-pointer font-semibold text-(--zt-tomato) underline underline-offset-4" onClick={() => { keep([...reserved, removed]); setRemoved(null) }}>{t.undo}</button></>}</p>
              </div>}
              <h3 className="mb-5 font-display text-3xl text-(--zt-forest) sm:text-4xl">{t.onShelf}</h3>
              <ul className="reveal reveal-list grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-4 sm:gap-x-6">{shelf.map(card)}</ul>
              <div className="mt-12 mb-5 flex flex-wrap items-center justify-between gap-x-4">
                <h3 className="font-display text-3xl text-(--zt-forest) sm:text-4xl">{t.suggestions}</h3>
                <button type="button" onClick={surpriseMe} className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold text-(--zt-tomato) underline underline-offset-5"><Icon name="spark" size={15} /> {t.surprise}</button>
                <p className="w-full text-[15px] text-[#4d543e]">{t.suggestText}</p>
              </div>
              <ul className="reveal reveal-list grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4 sm:gap-x-6">{suggestions.map(card)}</ul>
            </div>
          </div>
        </section>

        <section id="menu" className={`${gutters} bg-[#e9e8da] py-13 text-(--zt-forest) sm:py-18 lg:py-22`} aria-labelledby="menu-heading">
          <div className="mx-auto max-w-[1300px]">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-(--zt-forest) pb-5">
              <div>
                <p className={`${eyebrow} flex items-center gap-2 text-(--zt-tomato)`}><Icon name="cup" size={19} /> {MENU_IS_SAMPLE ? t.sample : t.realMenu}</p>
                <h2 id="menu-heading" className="mt-3 font-display text-[clamp(2.9rem,6.4vw,6.5rem)] leading-[.95] font-medium tracking-[-.05em] am-mid">{t.menuH}</h2>
              </div>
              {MENU_IS_SAMPLE && <p className="max-w-62 text-[15px] leading-relaxed">{t.menuNote}</p>}
            </div>
            {menuState.status === 'error' && <p role="alert" className="pt-6">{t.menuError} <button type="button" onClick={retryMenu} className="min-h-11 cursor-pointer font-semibold text-(--zt-tomato) underline underline-offset-4">{t.retry}</button></p>}
            <div className="reveal reveal-list grid gap-9 pt-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
              {categories.filter(c => menu.some(m => m.category === c.id)).map((category, i) => <div key={category.id} style={{ '--i': i } as React.CSSProperties}>
                <h3 className="font-display text-3xl italic [&:lang(am)]:not-italic">{category.name[lang]}</h3>
                <ul className="mt-1.5">
                  {menu.filter(m => m.category === category.id).map(item => <li key={item.id} className="border-b border-[#bec0aa] py-3">
                    <div className="flex justify-between gap-3 font-semibold"><h4>{itemName(item, lang)}</h4><p className="shrink-0">{item.price} {t.birr}</p></div>
                    <p className="mt-1 text-sm leading-relaxed text-[#46503b]">{lang === 'am' ? item.descriptionAm : item.description}</p>
                  </li>)}
                </ul>
              </div>)}
            </div>
          </div>
        </section>
      </main>
      <footer className={`${gutters} bg-(--zt-forest) py-8 text-(--zt-paper)`}>
        <div className="mx-auto flex max-w-[1540px] flex-wrap items-center justify-between gap-x-8 gap-y-3">
          <div className="flex items-center gap-3"><img src={image('zt-badge')} alt="" width="44" height="44" loading="lazy" className="size-11" /><p className="font-display pt-1 text-3xl" lang="en">Zaintexas Coffee House</p></div>
          <p className="text-sm">{t.foot}</p>
          {contact}
          <a href="#home" className="flex min-h-11 items-center gap-2 text-sm font-semibold hover:underline">{t.back} <span className="rotate-180"><Icon name="down" size={16} /></span></a>
        </div>
      </footer>

      <dialog ref={dialog} aria-labelledby="book-title" onClose={() => setSelected(null)} className="m-auto max-h-[88dvh] w-[min(92vw,480px)] overflow-auto border border-[#a47e5d] bg-(--zt-paper) p-6 text-(--zt-ink) shadow-2xl backdrop:bg-[#1c130ed9] sm:p-8">
        {selected && <div>
          <form method="dialog" className="flex justify-end"><button aria-label={t.closeBook} className="grid size-11 cursor-pointer place-items-center border border-[#a98d73] hover:bg-[#e9d8bc]"><Icon name="close" /></button></form>
          <p className={`${eyebrow} text-(--zt-tomato)`}>{selected.photo ? t.fromShelf : t.suggestion}</p>
          <h2 id="book-title" lang={selected.am ? 'am' : selected.title ? 'en' : lang} className="mt-2 font-display text-4xl leading-none font-semibold tracking-[-.055em] sm:text-5xl [&:lang(am)]:text-3xl [&:lang(am)]:leading-snug [&:lang(am)]:tracking-normal">{title(selected)}</h2>
          {selected.title && <p className="mt-2 text-sm text-[#624a39]">{selected.author[lang]}</p>}
          <p className="mt-5 text-base leading-7">{selected.title ? selected.note[lang] : t.otherNote}</p>
          {selected.title && <div className="mt-6 flex items-center gap-3 border-t border-[#bd9f80] pt-4 text-sm"><Icon name="cup" /> <span><strong>{t.pair}</strong> {selected.pairing[lang]}</span></div>}
          {selected.photo && <ReserveForm key={selected.id} book={selected} menu={menu} lang={lang} dayName={dayName} smsLink={smsLink} onSave={r => { setRemoved(null); keep([...reserved, r]) }} />}
        </div>}
      </dialog>
    </div>
  )
}

function ReserveForm({ book, menu, lang, dayName, smsLink, onSave }: { book: Book; menu: MenuItem[]; lang: Lang; dayName: (key: string) => string; smsLink: (r: Reservation) => string; onSave: (r: Reservation) => void }) {
  const t = text[lang]
  const firstDay = partOpen(0, 2) ? 0 : 1
  const [day, setDay] = useState(firstDay)
  const [part, setPart] = useState(() => [0, 1, 2].find(p => partOpen(firstDay, p))!)
  const [error, setError] = useState<'' | 'name' | 'wanted'>('')
  const [saved, setSaved] = useState<Reservation | null>(null)
  const done = useRef<HTMLHeadingElement>(null)
  useEffect(() => { if (saved) done.current?.focus() }, [saved])

  if (saved) return <div className="mt-6 border-t border-[#bd9f80] pt-5">
    <h3 ref={done} tabIndex={-1} className="font-display text-2xl leading-tight outline-none">{t.saved}</h3>
    <p className="mt-2 font-semibold">{saved.title}: {dayName(saved.day)}, {t.parts[saved.part]}</p>
    <p className="mt-2 text-[15px] leading-6">{t.savedText}</p>
    <a href={smsLink(saved)} className={`${button} mt-4 w-full bg-(--zt-forest) text-(--zt-paper) hover:bg-[#46543c]`}>{t.send} <Icon name="arrow" size={18} /></a>
  </div>

  const choice = 'flex min-h-12 cursor-pointer items-center justify-center border border-[#a98d73] px-1 text-center text-[15px] has-checked:border-(--zt-forest) has-checked:bg-(--zt-forest) has-checked:text-(--zt-paper) has-disabled:cursor-default has-disabled:opacity-40 has-focus-visible:outline-2 has-focus-visible:outline-offset-2'
  return <form noValidate className="mt-5 grid gap-4 border-t border-[#bd9f80] pt-5 text-[15px] font-semibold" onSubmit={e => {
    e.preventDefault()
    const data = new FormData(e.currentTarget), get = (k: string) => String(data.get(k) ?? '').trim()
    const missing = !book.title && !get('wanted') ? 'wanted' : !get('name') ? 'name' : ''
    setError(missing)
    if (missing) { e.currentTarget.querySelector<HTMLInputElement>(`[name=${missing}]`)?.focus(); return }
    store('zt-name', get('name'))
    const r = { id: Date.now(), title: book.title ?? get('wanted'), day: dayKey(day), part, drink: get('drink'), name: get('name') }
    onSave(r); setSaved(r)
  }}>
    {!book.title && <label>{t.otherLabel}<input name="wanted" maxLength={80} className={field} aria-describedby="reserve-error" /></label>}
    <fieldset><legend>{t.day}</legend><div className="mt-1.5 grid grid-cols-3 gap-2">{[0, 1, 2].map(d => <label key={d} className={choice}><input type="radio" name="day" className="sr-only" checked={day === d} disabled={d < firstDay} onChange={() => { setDay(d); if (!partOpen(d, part)) setPart([0, 1, 2].find(p => partOpen(d, p))!) }} />{dayName(dayKey(d))}</label>)}</div></fieldset>
    <fieldset><legend>{t.time}</legend><div className="mt-1.5 grid grid-cols-3 gap-2">{t.parts.map((p, i) => <label key={i} className={choice}><input type="radio" name="part" className="sr-only" checked={part === i} disabled={!partOpen(day, i)} onChange={() => setPart(i)} />{p}</label>)}</div></fieldset>
    <label>{t.drink}<select name="drink" className={field}><option value="">{t.later}</option>{menu.filter(m => m.category !== 'SNACKS').map(m => <option key={m.id} value={m.id}>{itemName(m, lang)}</option>)}</select></label>
    <label>{t.name}<input name="name" autoComplete="given-name" maxLength={40} defaultValue={load('zt-name', '')} className={field} aria-describedby="reserve-error" /></label>
    <p id="reserve-error" role="alert" className="text-[#a3261c] empty:hidden">{error === 'name' ? t.needName : error === 'wanted' ? t.needTitle : ''}</p>
    <button className={`${button} cursor-pointer bg-(--zt-forest) text-(--zt-paper) hover:bg-[#46543c]`}>{t.submit} <Icon name="arrow" size={18} /></button>
  </form>
}
