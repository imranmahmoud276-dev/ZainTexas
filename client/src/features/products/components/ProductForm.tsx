import { useState, type FormEvent, type ReactNode } from 'react'
import { birrToSantim, santimToBirr } from '../money'
import { errorBox, input, plainButton, primaryButton } from '../styles'
import { useProductText } from '../text'
import type { Product, ProductBadge, ProductCategory, ProductInput } from '../types/product.types'

interface Props {
  /** The product being edited, or undefined when adding a new one. */
  product?: Product
  onSave: (input: ProductInput) => Promise<void>
  onCancel: () => void
}

type FormError = 'nameRequired' | 'nameAmRequired' | 'priceInvalid' | 'saveFailed'

/**
 * Add / edit form. These checks are only for the owner's convenience;
 * the server (products.controller.ts parseProduct) runs the real validation.
 */
export default function ProductForm({ product, onSave, onCancel }: Props) {
  const { t } = useProductText()
  const [form, setForm] = useState({
    name: product?.name ?? '',
    nameAm: product?.nameAm ?? '',
    category: product?.category ?? ('HOT_DRINKS' as ProductCategory),
    price: product ? santimToBirr(product.priceSantim) : '',
    description: product?.description ?? '',
    descriptionAm: product?.descriptionAm ?? '',
    badge: product?.badge ?? ('' as ProductBadge | ''),
    featured: product?.featured ?? false,
    showOnPublicMenu: product?.showOnPublicMenu ?? true,
  })
  const [errors, setErrors] = useState<FormError[]>([])
  const [saving, setSaving] = useState(false)

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const priceSantim = birrToSantim(form.price)
    const found: FormError[] = []
    if (!form.name.trim()) found.push('nameRequired')
    if (!form.nameAm.trim()) found.push('nameAmRequired')
    if (priceSantim === undefined) found.push('priceInvalid')
    setErrors(found)
    if (found.length || priceSantim === undefined) return

    setSaving(true)
    try {
      await onSave({
        name: form.name.trim(),
        nameAm: form.nameAm.trim(),
        category: form.category,
        priceSantim,
        description: form.description.trim(),
        descriptionAm: form.descriptionAm.trim(),
        badge: form.badge || null,
        featured: form.featured,
        showOnPublicMenu: form.showOnPublicMenu,
      })
    } catch {
      setErrors(['saveFailed'])
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto flex max-w-xl flex-col gap-4" noValidate>
      <h1 className="text-2xl font-bold">{product ? t.editTitle : t.addTitle}</h1>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t.name}>
          <input value={form.name} onChange={(e) => set('name', e.target.value)} className={input} lang="en" />
        </Field>
        <Field label={t.nameAm}>
          <input value={form.nameAm} onChange={(e) => set('nameAm', e.target.value)} className={input} lang="am" />
        </Field>
        <Field label={t.priceField}>
          <input
            value={form.price}
            onChange={(e) => set('price', e.target.value)}
            inputMode="decimal"
            className={input}
          />
        </Field>
        <Field label={t.category}>
          <select
            value={form.category}
            onChange={(e) => set('category', e.target.value as ProductCategory)}
            className={input}
          >
            {Object.entries(t.categories).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field label={t.description}>
        <textarea
          value={form.description}
          onChange={(e) => set('description', e.target.value)}
          rows={2}
          className={`${input} py-3`}
          lang="en"
        />
      </Field>
      <Field label={t.descriptionAm}>
        <textarea
          value={form.descriptionAm}
          onChange={(e) => set('descriptionAm', e.target.value)}
          rows={2}
          className={`${input} py-3`}
          lang="am"
        />
      </Field>
      <Field label={t.badge}>
        <select
          value={form.badge}
          onChange={(e) => set('badge', e.target.value as ProductBadge | '')}
          className={input}
        >
          <option value="">{t.noBadge}</option>
          {Object.entries(t.badges).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </Field>

      <div>
        <Check checked={form.showOnPublicMenu} onChange={(v) => set('showOnPublicMenu', v)} label={t.showOnPublicMenu} />
        <Check checked={form.featured} onChange={(v) => set('featured', v)} label={t.featured} />
      </div>

      {errors.length > 0 && (
        <ul role="alert" className={errorBox}>
          {errors.map((err) => (
            <li key={err}>{t[err]}</li>
          ))}
        </ul>
      )}

      <div className="flex gap-3">
        <button type="button" onClick={onCancel} disabled={saving} className={`${plainButton} flex-1`}>
          {t.cancel}
        </button>
        <button type="submit" disabled={saving} className={`${primaryButton} flex-1`}>
          {saving ? t.saving : t.save}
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

function Check({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="flex min-h-12 items-center gap-3 text-[#4a2c1d]">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="size-5 accent-[#4a2c1d]"
      />
      {label}
    </label>
  )
}
