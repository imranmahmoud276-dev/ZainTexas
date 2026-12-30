import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { MenuItem } from '../../../products'
import type { SiteBook } from '../../data/books'
import { text, type Lang } from '../../data/siteText'
import { bookTitle, Cover, titleLang } from './Book'
import { Icon } from './Icon'
import { isStill } from './motion'
import { dayKey, firstOpenPart, load, partOpen, store, type Reservation } from './reservations'
import { CallLink } from './Street'

interface Props {
  book: SiteBook; from: DOMRect | null; menu: MenuItem[]; lang: Lang
  dayName: (key: string) => string; smsLink: (r: Reservation) => string
  onSave: (r: Reservation) => void; onClose: () => void; onAnother: () => void
}

/** The chosen book flies from its place, opens, and shows its story on the left page and the reservation on the right. */
export default function BookDialog({ book, from, menu, lang, dayName, smsLink, onSave, onClose, onAnother }: Props) {
  const t = text[lang]
  const dialog = useRef<HTMLDialogElement>(null), fly = useRef<HTMLDivElement>(null), lid = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)

  useLayoutEffect(() => {
    const el = dialog.current!
    if (!el.open) el.showModal()
    const to = lid.current!.getBoundingClientRect()
    let flight: Animation | undefined
    if (from && !isStill()) {
      const x = from.left + from.width / 2 - to.left - to.width / 2, y = from.top + from.height / 2 - to.top - to.height / 2
      flight = fly.current!.animate(
        [{ transform: `translate(${x}px,${y}px) scale(${from.width / to.width})` }, { transform: 'none' }],
        { duration: 620, easing: 'cubic-bezier(.5,0,.15,1)' })
    }
    const timer = setTimeout(() => setOpen(true), flight ? 430 : 0)
    return () => { clearTimeout(timer); flight?.cancel() }
  }, [from])

  return <dialog ref={dialog} aria-labelledby="book-title" className="reader" onClose={onClose} onClick={e => { if (e.target === e.currentTarget) dialog.current?.close() }}>
    <div ref={fly} className="reader-fly">
      <div className={`open-book ${open ? 'is-open' : ''}`}>
        <div className="pages">
          <div className="page is-left">
            <h2 id="book-title" lang={titleLang(book, lang)}>{bookTitle(book, lang)}</h2>
            {book.title && <p className="by">{book.author[lang]}</p>}
            <p>{book.title ? book.note[lang] : t.otherNote}</p>
            {book.title && <p><strong>{t.pair}</strong> {book.pairing[lang]}</p>}
          </div>
          <div className="page is-right">
            {book.photo
              ? <ReserveForm book={book} menu={menu} lang={lang} dayName={dayName} smsLink={smsLink} onSave={onSave} />
              : <div className="ask"><p>{t.ask}</p><CallLink lang={lang} /><button type="button" className="link" onClick={onAnother}>{t.another}</button></div>}
          </div>
        </div>
        <div ref={lid} className="lid" aria-hidden="true"><Cover book={book} lang={lang} /></div>
        <button type="button" className="close" aria-label={t.closeBook} onClick={() => dialog.current?.close()}><Icon name="close" /></button>
      </div>
    </div>
  </dialog>
}

function ReserveForm({ book, menu, lang, dayName, smsLink, onSave }: Pick<Props, 'book' | 'menu' | 'lang' | 'dayName' | 'smsLink' | 'onSave'>) {
  const t = text[lang]
  const firstDay = partOpen(0, 2) ? 0 : 1
  const [day, setDay] = useState(firstDay)
  const [part, setPart] = useState(() => firstOpenPart(firstDay))
  const [error, setError] = useState<'' | 'name' | 'wanted'>('')
  const [saved, setSaved] = useState<Reservation | null>(null)
  const done = useRef<HTMLHeadingElement>(null)
  useEffect(() => { if (saved) done.current?.focus() }, [saved])

  if (saved) return <div className="saved">
    <h3 ref={done} tabIndex={-1}>{t.saved}</h3>
    <p><strong>{saved.title}</strong><br />{dayName(saved.day)}, {t.parts[saved.part]}</p>
    <p>{t.savedText}</p>
    <a href={smsLink(saved)} className="button">{t.send}</a>
  </div>

  return <form noValidate className="reserve" onSubmit={e => {
    e.preventDefault()
    const data = new FormData(e.currentTarget), get = (k: string) => String(data.get(k) ?? '').trim()
    const missing = !book.title && !get('wanted') ? 'wanted' : !get('name') ? 'name' : ''
    setError(missing)
    if (missing) { e.currentTarget.querySelector<HTMLInputElement>(`[name=${missing}]`)?.focus(); return }
    store('zt-name', get('name'))
    const r = { id: Date.now(), title: book.title ?? get('wanted'), day: dayKey(day), part, drink: get('drink'), name: get('name') }
    onSave(r); setSaved(r)
  }}>
    {!book.title && <label>{t.otherLabel}<input name="wanted" maxLength={80} aria-describedby="reserve-error" /></label>}
    <fieldset><legend>{t.day}</legend><div className="choices">{[0, 1, 2].map(d => <label key={d}><input type="radio" name="day" className="sr-only" checked={day === d} disabled={d < firstDay} onChange={() => { setDay(d); if (!partOpen(d, part)) setPart(firstOpenPart(d)) }} />{dayName(dayKey(d))}</label>)}</div></fieldset>
    <fieldset><legend>{t.time}</legend><div className="choices">{t.parts.map((p, i) => <label key={i}><input type="radio" name="part" className="sr-only" checked={part === i} disabled={!partOpen(day, i)} onChange={() => setPart(i)} />{p}</label>)}</div></fieldset>
    <label>{t.drink}<select name="drink"><option value="">{t.later}</option>{menu.filter(m => m.category !== 'SNACKS').map(m => <option key={m.id} value={m.id}>{lang === 'am' ? m.nameAm : m.name}</option>)}</select></label>
    <label>{t.name}<input name="name" autoComplete="given-name" maxLength={40} defaultValue={load('zt-name', '')} aria-describedby="reserve-error" /></label>
    <p id="reserve-error" role="alert" className="error">{error === 'name' ? t.needName : error === 'wanted' ? t.needTitle : ''}</p>
    <button className="button">{t.submit}</button>
  </form>
}
