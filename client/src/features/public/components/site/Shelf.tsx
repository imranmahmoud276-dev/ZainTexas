import { useEffect, useRef, useState } from 'react'
import { suggestions, type SiteBook } from '../../data/books'
import { text, type Lang } from '../../data/siteText'
import { bookTitle, titleLang, Volume } from './Book'
import DepthPhoto, { type PhotoLight } from './DepthPhoto'
import { Icon } from './Icon'
import { clamp, coverRect, isPhone, isStill, mix, nearScreen, step, useFrame } from './motion'
import { shelfPicture } from './pictures'

/** Where the listed books stand in the photo of the shelf (0..1: left, top, width, height). */
const SPOTS: Record<string, readonly [number, number, number, number]> = {
  sifetu: [.645, .075, .185, .185], mengistu: [.605, .5, .185, .185], hiwot: [.415, .68, .15, .17],
}
/** On a phone the books stand in a row to swipe through. They turn to face you in the middle. Returns the middle one. */
function turnRow(row: HTMLElement) {
  const half = innerWidth / 2
  let middle: HTMLElement | null = null, nearest = Infinity
  for (const li of row.children as HTMLCollectionOf<HTMLElement>) {
    const b = li.getBoundingClientRect(), off = (b.left + b.width / 2 - half) / b.width
    li.style.setProperty('--stand', `${(16 + clamp(off, -1.2, 1.2) * -34).toFixed(1)}deg`)
    if (Math.abs(off) < nearest) { nearest = Math.abs(off); middle = li }
  }
  return middle
}
const FOCUS: readonly [number, number] = [.6, .5]

interface Props { lang: Lang; shelf: SiteBook[]; opened: SiteBook | null; onOpen: (book: SiteBook, from: HTMLElement) => void; children?: React.ReactNode }

/** The real shelf in the dark. A lamp hangs over it: move it, or look at a book and it finds that book on the shelf. */
export default function Shelf({ lang, shelf, opened, onOpen, children }: Props) {
  const t = text[lang]
  const frame = useRef<HTMLDivElement>(null), spots = useRef<HTMLDivElement>(null), bulb = useRef<HTMLDivElement>(null)
  const books = useRef<HTMLUListElement>(null)
  const hand = useRef<{ x: number; y: number } | null>(null)
  const light = useRef<PhotoLight>({ ambient: .3, lamp: 1.5, x: .45, y: .3 })
  const [active, setActive] = useState<string | null>(null)

  // The book nearest the middle of the screen is the one the lamp looks for.
  useEffect(() => {
    const seen = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting && !isPhone()) setActive((e.target as HTMLElement).dataset.book!) }), { rootMargin: '-55% 0px -35% 0px' })
    document.querySelectorAll('[data-book]').forEach(x => seen.observe(x))
    return () => seen.disconnect()
  }, [shelf.length])

  useFrame((now, dt) => {
    const el = frame.current
    if (books.current && isPhone() && nearScreen(books.current, 0)) {
      const id = turnRow(books.current)?.dataset.book
      if (id && id !== active) setActive(id)
    }
    if (!el || !nearScreen(el, 0)) return
    const l = light.current
    const box = coverRect(el.clientWidth, el.clientHeight, shelfPicture.w, shelfPicture.h, [FOCUS[0], l.focusY ?? FOCUS[1]])
    if (spots.current) Object.assign(spots.current.style, { left: `${box.x}px`, top: `${box.y}px`, width: `${box.w}px`, height: `${box.h}px` })
    if (isStill()) { Object.assign(l, { ambient: 1, lamp: 0 }); return }
    const spot = active ? SPOTS[active] : undefined
    const goal = hand.current ?? (spot ? { x: spot[0] + spot[2] / 2, y: spot[1] + spot[3] / 2 } : { x: .5, y: .38 })
    const k = 1 - Math.exp(-dt * (hand.current ? 9 : 3))
    l.x = mix(l.x, goal.x + (hand.current ? 0 : Math.sin(now * 1.1) * .03), k)
    l.y = mix(l.y, goal.y, k)
    l.ambient = .3
    l.lamp = 1.75 + Math.sin(now * 9) * .015
    // On a phone only part of the shelf fits, so the view follows the lamp.
    if (!hand.current) l.focusY = mix(l.focusY ?? .5, clamp((l.y - .5) * 1.5 + .5), k)
    if (bulb.current) bulb.current.style.transform = `translate3d(${box.x + l.x * box.w}px,${box.y + l.y * box.h}px,0)`
  })

  const move = (e: React.PointerEvent) => {
    const b = spots.current!.getBoundingClientRect()
    hand.current = { x: (e.clientX - b.left) / b.width, y: (e.clientY - b.top) / b.height }
  }

  return <section id="bookshelf" aria-labelledby="shelf-heading" className="shelf" data-tone="paper">
    <div className="shelf-photo">
      <div ref={frame} className="shelf-frame" onPointerMove={move} onPointerDown={move} onPointerLeave={() => { hand.current = null }}>
        <DepthPhoto picture={shelfPicture} alt={t.shelfAlt} focus={FOCUS} depth={.035} light={light} className="fill" />
        <div ref={bulb} className="glow" aria-hidden="true" />
        <div ref={spots} className="spots">
          {shelf.filter(b => SPOTS[b.id]).map(b => { const [x, y, w, h] = SPOTS[b.id]; return <button key={b.id} type="button" tabIndex={-1} aria-hidden="true" title={bookTitle(b, lang)}
            className={active === b.id ? 'is-active' : ''} style={{ left: `${x * 100}%`, top: `${y * 100}%`, width: `${w * 100}%`, height: `${h * 100}%` }} onClick={e => onOpen(b, e.currentTarget)} /> })}
        </div>
        <p className="hint" aria-hidden="true">{t.lampHint}</p>
      </div>
    </div>
    <div className="shelf-list">
      <h2 id="shelf-heading">{t.shelfH[0]}<br />{t.shelfH[1]}</h2>
      <p className="lead">{t.shelfText}</p>
      {children}
      <h3 className="sr-only">{t.onShelf}</h3>
      <ul key={shelf.length} ref={books}>
        {shelf.map(b => <li key={b.id} data-book={b.id} className={active === b.id ? 'is-active' : ''} onPointerEnter={e => { if (e.pointerType === 'mouse') setActive(b.id) }}>
          <Volume book={b} lang={lang} out={opened?.id === b.id} onOpen={from => { setActive(b.id); onOpen(b, from) }} />
          <div><p lang={titleLang(b, lang)} className="name">{bookTitle(b, lang)}</p><p>{b.title ? b.author[lang] : t.otherBy}</p>
            <button type="button" className="link" onClick={() => onOpen(b, document.querySelector<HTMLElement>(`#book-${CSS.escape(b.id)} .volume-front`)!)}>{t.reserve}<span className="sr-only"> {bookTitle(b, lang)}</span></button></div>
        </li>)}
      </ul>
    </div>
  </section>
}

/** Four books to read next, standing on a plank. "Surprise me" runs along them and pulls one out. */
export function Suggestions({ lang, opened, onOpen }: Pick<Props, 'lang' | 'opened' | 'onOpen'>) {
  const t = text[lang]
  const row = useRef<HTMLUListElement>(null)
  const last = useRef(-1), busy = useRef(false)

  useFrame(() => {
    const el = row.current
    if (!el || !nearScreen(el)) return
    if (isPhone()) { turnRow(el); return }
    // The books turn from their spines towards you as the plank comes up the screen.
    const p = isStill() ? 1 : step(1, .45, el.getBoundingClientRect().top / innerHeight)
    el.style.setProperty('--stand', `${mix(76, 36, p)}deg`)
  })

  async function surprise() {
    if (busy.current) return
    busy.current = true
    let pick = Math.floor(Math.random() * suggestions.length)
    if (pick === last.current) pick = (pick + 1) % suggestions.length
    last.current = pick
    const books = [...row.current!.querySelectorAll<HTMLElement>('.volume')]
    row.current!.scrollIntoView({ block: 'center', behavior: isStill() ? 'instant' : 'smooth' })
    if (!isStill()) {
      const order = [...books.keys(), ...books.keys()].slice(0, books.length + pick + 1)
      for (const i of order) {
        books[i].animate([{ transform: 'none' }, { transform: 'translateY(-26px)' }, { transform: 'none' }], { duration: 340, easing: 'ease-out' })
        await new Promise(r => setTimeout(r, 95))
      }
      books[pick].parentElement!.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' })
      await new Promise(r => setTimeout(r, isPhone() ? 520 : 220))
    }
    busy.current = false
    onOpen(suggestions[pick], books[pick].querySelector<HTMLElement>('.volume-front')!)
  }

  return <section className="suggest" aria-labelledby="suggest-heading" data-tone="paper">
    <div className="suggest-head">
      <h2 id="suggest-heading">{t.suggestions}</h2>
      <p>{t.suggestText}</p>
      <button type="button" className="button" onClick={surprise}>{t.surprise} <Icon name="arrow" size={18} /></button>
    </div>
    <div className="plank-scroll">
      <ul ref={row} className="plank">{suggestions.map(b => <li key={b.id}><Volume book={b} lang={lang} out={opened?.id === b.id} onOpen={from => onOpen(b, from)} /></li>)}</ul>
      <div className="board" aria-hidden="true" />
    </div>
  </section>
}
