import type { CSSProperties, PointerEvent } from 'react'
import type { SiteBook } from '../../data/books'
import type { Lang } from '../../data/siteText'
import { text } from '../../data/siteText'
import { isStill } from './motion'
import { image } from './pictures'

export const bookTitle = (book: SiteBook, lang: Lang) => book.title ?? text[lang].other_
export const titleLang = (book: SiteBook, lang: Lang) => book.am ? 'am' : book.title ? 'en' : lang
const realCover = (book: SiteBook) => book.title !== null && book.photo && book.photo !== 'zt-shelf-close' ? image(book.photo) : null

/** Front of a book: the photo of the real cover, or cloth with the title pressed into it. */
export function Cover({ book, lang }: { book: SiteBook; lang: Lang }) {
  const photo = realCover(book)
  if (photo) return <img src={photo} alt="" className="cover-photo" />
  return <span className="cloth" style={{ backgroundColor: book.color, color: book.ink }}>
    <span lang={titleLang(book, lang)} className="cloth-title">{bookTitle(book, lang)}</span>
    <span className="cloth-author">{book.title ? book.author[lang] : text[lang].otherBy}</span>
  </span>
}

const tilt = (e: PointerEvent<HTMLElement>) => {
  if (e.pointerType !== 'mouse' || isStill()) return
  const el = e.currentTarget, b = el.getBoundingClientRect()
  el.style.setProperty('--turn', `${((e.clientX - b.left) / b.width - .5) * -34}deg`)
  el.style.setProperty('--nod', `${((e.clientY - b.top) / b.height - .5) * 16}deg`)
}
const rest = (e: PointerEvent<HTMLElement>) => { e.currentTarget.style.removeProperty('--turn'); e.currentTarget.style.removeProperty('--nod') }

/** A book you can turn with the pointer: cover, spine, page edges and a first page behind the cover. */
export function Volume({ book, lang, onOpen, out }: { book: SiteBook; lang: Lang; onOpen: (from: HTMLElement) => void; out: boolean }) {
  return <button type="button" id={`book-${book.id}`} aria-haspopup="dialog" className={`volume ${out ? 'is-out' : ''}`} onPointerMove={tilt} onPointerLeave={rest}
    onClick={e => onOpen(e.currentTarget.querySelector<HTMLElement>('.volume-front')!)} style={{ '--cloth': book.color } as CSSProperties}>
    <span className="volume-body" aria-hidden="true">
      <span className="volume-page" />
      <span className="volume-front"><Cover book={book} lang={lang} /></span>
      <span className="volume-spine" /><span className="volume-edge" /><span className="volume-top" />
    </span>
    <span className="sr-only">{bookTitle(book, lang)}</span>
  </button>
}
