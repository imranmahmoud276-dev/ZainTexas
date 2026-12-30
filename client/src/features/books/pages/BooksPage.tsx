import { useMemo, useState } from 'react'
import { Badge, BookCover, Empty, ErrorCard, LoadingCard, Search } from '../../public/components/ui'
import { useLocale } from '../../public/locale'
import { useLoad } from '../../public/useLoad'
import { fetchBooks } from '../api/booksApi'
import type { Book } from '../types/book.types'

/**
 * PUBLIC Book Reading Corner (Figma Make design). Rendered inside the public
 * site layout (features/public), which loads the styles.
 */
const copiesLabel = (n: number) => `${n} ${n === 1 ? 'copy' : 'copies'}`

export default function BooksPage() {
  const { locale } = useLocale()
  const am = locale === 'AM'
  const { state, retry } = useLoad(fetchBooks)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const books = useMemo(() => (state.status === 'ready' ? state.data : []), [state])
  const categories = useMemo(() => [...new Set(books.map((b) => b.category))].sort(), [books])
  const visible = useMemo(() => {
    const q = search.trim().toLowerCase()
    return books.filter(
      (b) =>
        (!category || b.category === category) &&
        (!q || [b.title, b.titleAm, b.author].filter(Boolean).join(' ').toLowerCase().includes(q)),
    )
  }, [books, search, category])

  // Index in the full list keeps each book's cover color stable while filtering.
  const coverIndex = (b: Book) => books.indexOf(b)
  const selected = books.find((b) => b.id === selectedId)

  if (selected) {
    return (
      <div className="public-wrap public-page">
        <button type="button" className="back public-back" onClick={() => setSelectedId(null)}>
          ← Back to the shelf
        </button>
        <div className="book-detail public-book-detail">
          <BookCover n={coverIndex(selected)} title={selected.title} author={selected.author} />
          <article>
            <Badge tone="gold">{selected.category}</Badge>
            <h1>{selected.title}</h1>
            {selected.titleAm && <h2>{selected.titleAm}</h2>}
            <p className="author">by {selected.author}</p>
            <p>{selected.description}</p>
            {selected.descriptionAm && <p className="amharic-desc">{selected.descriptionAm}</p>}
            <dl>
              <dt>Language</dt>
              <dd>{selected.language}</dd>
              <dt>On the shelf</dt>
              <dd>{copiesLabel(selected.copies)}</dd>
              <dt>Digital copy</dt>
              <dd>{selected.digitalFile?.format ?? 'Not available'}</dd>
            </dl>
            {selected.digitalFile && (
              <a className="btn primary" href={selected.digitalFile.url} target="_blank" rel="noopener noreferrer">
                <span>Open digital copy · {selected.digitalFile.format}</span>
              </a>
            )}
          </article>
        </div>
      </div>
    )
  }

  return (
    <div className="public-wrap public-page">
      <div className="library-hero public-library">
        <p>TEXAS COFFEE & DAIRY LOUNGE</p>
        <h1>{am ? 'የመጽሐፍ ንባብ ማዕዘን' : 'Book Reading Corner'}</h1>
        <em>{am ? 'አንድ ኩባያ ይያዙ፣ መጽሐፍ ይምረጡ' : 'Grab a cup, pick a book'}</em>
      </div>
      <Search
        value={search}
        onChange={setSearch}
        placeholder={am ? 'በርዕስ ወይም በደራሲ ይፈልጉ' : 'Search by title or author'}
      />
      <div className="chips public-chips">
        <button type="button" className={category ? '' : 'active'} onClick={() => setCategory('')}>
          All books
        </button>
        {categories.map((c) => (
          <button type="button" key={c} className={category === c ? 'active' : ''} onClick={() => setCategory(c)}>
            {c}
          </button>
        ))}
      </div>

      {state.status === 'loading' && <LoadingCard />}
      {state.status === 'error' && <ErrorCard title="Couldn’t load books" onRetry={retry} />}
      {state.status === 'ready' &&
        (visible.length === 0 ? (
          <Empty title="No books match your search" text="Try changing your search or filters." />
        ) : (
          <div className="book-grid public-books-grid">
            {visible.map((b) => (
              <button type="button" className="book-card" key={b.id} onClick={() => setSelectedId(b.id)}>
                <BookCover n={coverIndex(b)} title={b.title} author={b.author} />
                <div>
                  <span>
                    {b.digitalFile && <Badge tone="green">{b.digitalFile.format}</Badge>}
                    <small>{b.category}</small>
                  </span>
                  <b>{b.title}</b>
                  {b.titleAm && <strong>{b.titleAm}</strong>}
                  <p>{b.author}</p>
                  <small>{copiesLabel(b.copies)} on shelf</small>
                </div>
              </button>
            ))}
          </div>
        ))}
    </div>
  )
}
