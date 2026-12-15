import { useEffect, useMemo, useState } from 'react'
import { createBook, fetchAllBooks, updateBook } from '../api/booksApi'
import BookForm from '../components/BookForm'
import { fonts } from '../theme'
import type { Book, BookInput } from '../types/book.types'

/**
 * OWNER ONLY. Lives under the logged-in area (e.g. /app/books) behind
 * <RequireRole role="OWNER">, which Imran adds in App.tsx.
 * The real protection is on the server (requireRole('OWNER') on POST/PATCH).
 * The public shelf is BooksPage.
 */
type Mode = { kind: 'list' } | { kind: 'add' } | { kind: 'edit'; book: Book }

export default function BooksAdminPage() {
  const [books, setBooks] = useState<Book[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [mode, setMode] = useState<Mode>({ kind: 'list' })
  const [search, setSearch] = useState('')
  const [showHidden, setShowHidden] = useState(true)
  const [confirmHide, setConfirmHide] = useState<Book | null>(null)
  const [busyId, setBusyId] = useState('')

  function fetchInto(isCancelled: () => boolean) {
    fetchAllBooks()
      .then((list) => !isCancelled() && setBooks(list))
      .catch(() => !isCancelled() && setError("Couldn't load books."))
      .finally(() => !isCancelled() && setLoading(false))
  }

  useEffect(() => {
    let cancelled = false
    fetchInto(() => cancelled)
    return () => {
      cancelled = true
    }
  }, [])

  function retry() {
    setLoading(true)
    setError('')
    fetchInto(() => false)
  }

  const categories = useMemo(() => [...new Set(books.map((b) => b.category))].sort(), [books])

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase()
    return books.filter(
      (b) =>
        (showHidden || b.active) &&
        (!q || [b.title, b.titleAm, b.author].filter(Boolean).join(' ').toLowerCase().includes(q)),
    )
  }, [books, search, showHidden])

  function replace(updated: Book) {
    setBooks((list) => list.map((b) => (b.id === updated.id ? updated : b)))
  }

  async function handleSave(input: BookInput) {
    if (mode.kind === 'edit') replace(await updateBook(mode.book.id, input))
    else {
      const created = await createBook(input)
      setBooks((list) => [...list, created])
    }
    setMode({ kind: 'list' })
  }

  async function setActive(book: Book, active: boolean) {
    setBusyId(book.id)
    setError('')
    try {
      replace(await updateBook(book.id, { active }))
    } catch {
      setError(`Couldn't update "${book.title}". Try again.`)
    } finally {
      setBusyId('')
      setConfirmHide(null)
    }
  }

  if (mode.kind !== 'list') {
    return (
      <main className="mx-auto min-h-screen max-w-md bg-[#f6ecd9] p-4">
        <BookForm
          book={mode.kind === 'edit' ? mode.book : undefined}
          categories={categories}
          onSave={handleSave}
          onCancel={() => setMode({ kind: 'list' })}
        />
      </main>
    )
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-4 bg-[#f6ecd9] p-4">
      <header className="flex items-center justify-between gap-3 rounded-xl border-2 border-[#c9a15a] bg-[#2b1a12] px-4 py-4">
        <div>
          <h1 className="text-2xl font-bold text-[#f6ecd9]" style={{ fontFamily: fonts.heading }}>
            Manage books
          </h1>
          <p className="text-sm text-[#c9a15a]">
            {books.filter((b) => b.active).length} on the shelf · {books.filter((b) => !b.active).length} hidden
          </p>
        </div>
        <button
          type="button"
          onClick={() => setMode({ kind: 'add' })}
          className="min-h-12 rounded-xl bg-[#c9a15a] px-4 font-semibold text-[#2b1a12] active:bg-[#a8833f]"
        >
          + Add book
        </button>
      </header>

      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search title or author"
        className="rounded-xl border border-[#c9a15a] bg-[#fffaf0] px-4 py-3 text-[#2b1a12] placeholder:text-[#4a2c1d]/50"
      />
      <label className="flex items-center gap-2 text-sm text-[#4a2c1d]">
        <input type="checkbox" checked={showHidden} onChange={(e) => setShowHidden(e.target.checked)} className="size-5" />
        Show hidden books
      </label>

      {error && (
        <p role="alert" className="rounded-xl border border-[#a33a2b] bg-[#a33a2b]/10 p-3 text-sm text-[#a33a2b]">
          {error}{' '}
          <button type="button" onClick={retry} className="font-semibold underline">
            Retry
          </button>
        </p>
      )}

      {loading ? (
        <p className="py-8 text-center text-[#4a2c1d]/70">Loading…</p>
      ) : visible.length === 0 ? (
        <p className="py-8 text-center text-[#4a2c1d]/70">No books match your search.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {visible.map((book) => (
            <li
              key={book.id}
              className={`rounded-xl border border-[#c9a15a]/60 bg-[#fffaf0] p-3 shadow-sm ${book.active ? '' : 'opacity-60'}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-lg font-bold text-[#2b1a12]" style={{ fontFamily: fonts.heading }}>
                    {book.title}
                  </p>
                  {book.titleAm && <p className="truncate text-sm text-[#4a2c1d]">{book.titleAm}</p>}
                  <p className="truncate text-sm text-[#4a2c1d]/80">
                    {book.author} · {book.category} · {book.copies} {book.copies === 1 ? 'copy' : 'copies'}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${
                    book.active ? 'bg-[#4f7a3a] text-white' : 'border border-[#4a2c1d]/40 text-[#4a2c1d]'
                  }`}
                >
                  {book.active ? 'On shelf' : 'Hidden'}
                </span>
              </div>

              {confirmHide?.id === book.id ? (
                <div className="mt-3 rounded-lg bg-[#f6ecd9] p-3 text-sm text-[#2b1a12]">
                  <p>Hide this book from the public shelf? It isn't deleted, and you can show it again any time.</p>
                  <div className="mt-2 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmHide(null)}
                      className="min-h-12 flex-1 rounded-xl border-2 border-[#c9a15a] font-semibold text-[#a8833f]"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={busyId === book.id}
                      onClick={() => setActive(book, false)}
                      className="min-h-12 flex-1 rounded-xl bg-[#a33a2b] font-semibold text-white disabled:opacity-60"
                    >
                      {busyId === book.id ? 'Hiding…' : 'Hide book'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setMode({ kind: 'edit', book })}
                    className="min-h-12 flex-1 rounded-xl border-2 border-[#c9a15a] font-semibold text-[#a8833f]"
                  >
                    Edit
                  </button>
                  {book.active ? (
                    <button
                      type="button"
                      onClick={() => setConfirmHide(book)}
                      className="min-h-12 flex-1 rounded-xl border-2 border-[#a33a2b]/60 font-semibold text-[#a33a2b]"
                    >
                      Hide
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={busyId === book.id}
                      onClick={() => setActive(book, true)}
                      className="min-h-12 flex-1 rounded-xl border-2 border-[#4f7a3a] font-semibold text-[#4f7a3a] disabled:opacity-60"
                    >
                      {busyId === book.id ? 'Showing…' : 'Show on shelf'}
                    </button>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
