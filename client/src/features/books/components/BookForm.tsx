import { useState, type FormEvent, type ReactNode } from 'react'
import { fonts } from '../theme'
import type { Book, BookInput, DigitalFormat } from '../types/book.types'

interface Props {
  /** The book being edited, or undefined when adding a new one. */
  book?: Book
  /** Existing categories, offered as suggestions so spellings stay consistent. */
  categories: string[]
  onSave: (input: BookInput) => Promise<void>
  onCancel: () => void
}

const LANGUAGES: Book['language'][] = ['English', 'Amharic', 'Other']

function isHttpUrl(value: string) {
  try {
    const { protocol } = new URL(value)
    return protocol === 'http:' || protocol === 'https:'
  } catch {
    return false
  }
}

const inputClass =
  'w-full rounded-xl border border-[#c9a15a] bg-[#fffaf0] px-4 py-3 text-[#2b1a12] placeholder:text-[#4a2c1d]/50'

/**
 * Add / edit form. These checks are only for the user's convenience;
 * the server (books.controller.ts parseBook) runs the real validation.
 */
export default function BookForm({ book, categories, onSave, onCancel }: Props) {
  const [form, setForm] = useState({
    title: book?.title ?? '',
    titleAm: book?.titleAm ?? '',
    author: book?.author ?? '',
    description: book?.description ?? '',
    descriptionAm: book?.descriptionAm ?? '',
    category: book?.category ?? '',
    language: book?.language ?? ('English' as Book['language']),
    copies: String(book?.copies ?? 1),
    coverUrl: book?.coverUrl ?? '',
    fileFormat: (book?.digitalFile?.format ?? '') as DigitalFormat | '',
    fileUrl: book?.digitalFile?.url ?? '',
    fileSizeKb: book?.digitalFile?.sizeKb !== undefined ? String(book.digitalFile.sizeKb) : '',
  })
  const [errors, setErrors] = useState<string[]>([])
  const [saving, setSaving] = useState(false)

  const set = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }))

  function validate(): string[] {
    const errs: string[] = []
    if (!form.title.trim()) errs.push('Title is required')
    if (!form.author.trim()) errs.push('Author is required')
    if (!form.description.trim()) errs.push('Description is required')
    if (!form.category.trim()) errs.push('Category is required')
    if (!/^\d+$/.test(form.copies)) errs.push('Copies must be a whole number, 0 or more')
    if (form.coverUrl && !isHttpUrl(form.coverUrl)) errs.push('Cover link must start with http:// or https://')
    if (form.fileFormat || form.fileUrl) {
      if (!form.fileFormat) errs.push('Choose PDF or EPUB for the digital copy')
      if (!isHttpUrl(form.fileUrl)) errs.push('Digital copy link must start with http:// or https://')
      if (form.fileSizeKb && !/^\d+$/.test(form.fileSizeKb)) errs.push('File size must be a whole number of KB')
    }
    return errs
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const errs = validate()
    setErrors(errs)
    if (errs.length) return

    const input: BookInput = {
      title: form.title.trim(),
      titleAm: form.titleAm.trim() || undefined,
      author: form.author.trim(),
      description: form.description.trim(),
      descriptionAm: form.descriptionAm.trim() || undefined,
      category: form.category.trim(),
      language: form.language,
      copies: Number(form.copies),
      coverUrl: form.coverUrl.trim() || undefined,
      digitalFile: form.fileFormat
        ? {
            format: form.fileFormat,
            url: form.fileUrl.trim(),
            sizeKb: form.fileSizeKb ? Number(form.fileSizeKb) : undefined,
          }
        : undefined,
    }

    setSaving(true)
    try {
      await onSave(input)
    } catch (err) {
      setErrors([err instanceof Error ? err.message : 'Saving failed, try again'])
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3" noValidate>
      <h2 className="text-2xl font-bold text-[#2b1a12]" style={{ fontFamily: fonts.heading }}>
        {book ? 'Edit book' : 'Add book'}
      </h2>

      {errors.length > 0 && (
        <ul role="alert" className="rounded-xl border border-[#a33a2b] bg-[#a33a2b]/10 p-3 text-sm text-[#a33a2b]">
          {errors.map((err) => (
            <li key={err}>{err}</li>
          ))}
        </ul>
      )}

      <Field label="Title *">
        <input value={form.title} onChange={set('title')} className={inputClass} />
      </Field>
      <Field label="Amharic title">
        <input value={form.titleAm} onChange={set('titleAm')} className={inputClass} lang="am" />
      </Field>
      <Field label="Author *">
        <input value={form.author} onChange={set('author')} className={inputClass} />
      </Field>
      <Field label="Description *">
        <textarea value={form.description} onChange={set('description')} rows={3} className={inputClass} />
      </Field>
      <Field label="Amharic description">
        <textarea value={form.descriptionAm} onChange={set('descriptionAm')} rows={3} className={inputClass} lang="am" />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Category *">
          <input value={form.category} onChange={set('category')} list="book-categories" className={inputClass} />
          <datalist id="book-categories">
            {categories.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </Field>
        <Field label="Language">
          <select value={form.language} onChange={set('language')} className={inputClass}>
            {LANGUAGES.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="Copies on the shelf *">
        <input value={form.copies} onChange={set('copies')} inputMode="numeric" className={inputClass} />
      </Field>
      <Field label="Cover image link">
        <input value={form.coverUrl} onChange={set('coverUrl')} placeholder="https://…" className={inputClass} />
      </Field>

      <fieldset className="flex flex-col gap-3 rounded-xl border border-[#c9a15a]/60 p-3">
        <legend className="px-1 text-sm font-medium text-[#4a2c1d]">Digital copy (optional)</legend>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Format">
            <select value={form.fileFormat} onChange={set('fileFormat')} className={inputClass}>
              <option value="">None</option>
              <option>PDF</option>
              <option>EPUB</option>
            </select>
          </Field>
          <Field label="Size (KB)">
            <input value={form.fileSizeKb} onChange={set('fileSizeKb')} inputMode="numeric" className={inputClass} />
          </Field>
        </div>
        <Field label="File link">
          <input value={form.fileUrl} onChange={set('fileUrl')} placeholder="https://…" className={inputClass} />
        </Field>
        <p className="text-xs text-[#4a2c1d]/70">Only add files you have the right to share. Anyone can open them.</p>
      </fieldset>

      <div className="flex gap-3 pt-1">
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className="flex-1 rounded-xl border-2 border-[#c9a15a] px-4 py-3 font-semibold text-[#a8833f] disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="flex-1 rounded-xl border-2 border-[#c9a15a] bg-[#2b1a12] px-4 py-3 font-semibold text-[#f6ecd9] disabled:opacity-60"
        >
          {saving ? 'Saving…' : 'Save'}
        </button>
      </div>
    </form>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-sm font-medium text-[#4a2c1d]">
      {label}
      {children}
    </label>
  )
}
