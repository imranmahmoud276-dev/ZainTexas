import { useEffect, useState, type FormEvent } from 'react'
import { fetchPriceHistory } from '../api/productsApi'
import { birrToSantim, santimToBirr } from '../money'
import { errorBox, input, plainButton, primaryButton } from '../styles'
import { useProductText } from '../text'
import type { PriceChange, Product } from '../types/product.types'

interface Props {
  product: Product
  onSave: (priceSantim: number) => Promise<void>
  onClose: () => void
}

/** Change one price, and see who changed it before. */
export default function PricePanel({ product, onSave, onClose }: Props) {
  const { t, lang } = useProductText()
  const [price, setPrice] = useState(santimToBirr(product.priceSantim))
  const [error, setError] = useState<'priceInvalid' | 'saveFailed' | null>(null)
  const [saving, setSaving] = useState(false)
  const [history, setHistory] = useState<PriceChange[] | 'loading' | 'failed'>('loading')

  useEffect(() => {
    let cancelled = false
    fetchPriceHistory(product.id)
      .then((list) => !cancelled && setHistory(list))
      .catch(() => !cancelled && setHistory('failed'))
    return () => {
      cancelled = true
    }
  }, [product.id])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const priceSantim = birrToSantim(price)
    if (priceSantim === undefined) {
      setError('priceInvalid')
      return
    }
    setError(null)
    setSaving(true)
    try {
      await onSave(priceSantim)
    } catch {
      setError('saveFailed')
      setSaving(false)
    }
  }

  const date = new Intl.DateTimeFormat(lang === 'am' ? 'am-ET' : 'en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Africa/Addis_Ababa',
  })

  return (
    <div className="mt-3 space-y-4 rounded-xl bg-[#f6efe2] p-3">
      <form onSubmit={handleSubmit} className="space-y-3" noValidate>
        <label className="flex flex-col gap-1 text-sm font-medium text-[#4a2c1d]">
          {t.newPrice}
          <input
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            onFocus={(e) => e.target.select()}
            inputMode="decimal"
            autoFocus
            className={input}
          />
        </label>
        {error && (
          <p role="alert" className={errorBox}>
            {t[error]}
          </p>
        )}
        <div className="flex gap-2">
          <button type="button" onClick={onClose} disabled={saving} className={`${plainButton} flex-1`}>
            {t.close}
          </button>
          <button type="submit" disabled={saving} className={`${primaryButton} flex-1`}>
            {saving ? t.saving : t.savePrice}
          </button>
        </div>
      </form>

      <div className="text-sm text-[#4a2c1d]">
        <h3 className="font-semibold">{t.history}</h3>
        {history === 'loading' && <p className="mt-1">{t.loading}</p>}
        {history === 'failed' && <p className="mt-1">{t.historyFailed}</p>}
        {Array.isArray(history) && history.length === 0 && <p className="mt-1">{t.noHistory}</p>}
        {Array.isArray(history) && history.length > 0 && (
          <ul className="mt-1 divide-y divide-[#e3d2b4]">
            {history.map((change) => (
              <li key={change.id} className="py-2">
                <p className="font-medium text-[#2b1a12]">
                  {change.beforeSantim === null ? `${t.firstPrice}: ` : `${santimToBirr(change.beforeSantim)} → `}
                  {santimToBirr(change.afterSantim)} {t.birr}
                </p>
                <p>
                  {date.format(new Date(change.changedAt))} · {t.by(change.changedBy)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
