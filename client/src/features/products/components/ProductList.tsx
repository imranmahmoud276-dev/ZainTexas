import { useState } from 'react'
import { santimToBirr } from '../money'
import { dangerButton, errorBox, plainButton } from '../styles'
import { useProductText } from '../text'
import type { Product } from '../types/product.types'
import PricePanel from './PricePanel'

interface Props {
  products: Product[]
  onEdit: (product: Product) => void
  onSavePrice: (product: Product, priceSantim: number) => Promise<void>
  onSetActive: (product: Product, active: boolean) => Promise<void>
}

export default function ProductList({ products, onEdit, onSavePrice, onSetActive }: Props) {
  const { t, lang } = useProductText()
  /** One product at a time has its price or its hide question open. */
  const [open, setOpen] = useState<{ id: string; panel: 'price' | 'hide' } | null>(null)
  const [busyId, setBusyId] = useState('')
  const [failedId, setFailedId] = useState('')

  async function setActive(product: Product, active: boolean) {
    setBusyId(product.id)
    setFailedId('')
    try {
      await onSetActive(product, active)
      setOpen(null)
    } catch {
      setFailedId(product.id)
    } finally {
      setBusyId('')
    }
  }

  return (
    <ul className="grid items-start gap-3 md:grid-cols-2">
      {products.map((product) => {
        const panel = open?.id === product.id ? open.panel : null
        const [name, otherName] = lang === 'am' ? [product.nameAm, product.name] : [product.name, product.nameAm]
        const busy = busyId === product.id

        return (
          <li key={product.id} className="rounded-2xl border border-[#e3d2b4] bg-[#fffaf0] p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-lg font-bold break-words">{name}</h2>
                <p className="text-sm break-words text-[#4a2c1d]">{otherName}</p>
              </div>
              <p className="shrink-0 text-lg font-bold">
                {santimToBirr(product.priceSantim)} <span className="text-sm font-medium">{t.birr}</span>
              </p>
            </div>

            <div className="mt-2 flex flex-wrap gap-2 text-xs font-semibold">
              <span
                className={`rounded-full px-2.5 py-1 ${
                  product.active ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-700'
                }`}
              >
                {product.active ? t.onSale : t.hidden}
              </span>
              <span className="rounded-full bg-[#eadcc3] px-2.5 py-1 text-[#4a2c1d]">
                {t.categories[product.category]}
              </span>
              {product.badge && (
                <span className="rounded-full bg-amber-100 px-2.5 py-1 text-amber-800">{t.badges[product.badge]}</span>
              )}
              {product.active && !product.showOnPublicMenu && (
                <span className="rounded-full bg-gray-200 px-2.5 py-1 text-gray-700">{t.notOnWebsite}</span>
              )}
            </div>

            {failedId === product.id && (
              <p role="alert" className={`mt-3 ${errorBox}`}>
                {t.updateFailed(name)}
              </p>
            )}

            {panel === 'price' && (
              <PricePanel
                product={product}
                onSave={async (priceSantim) => {
                  await onSavePrice(product, priceSantim)
                  setOpen(null)
                }}
                onClose={() => setOpen(null)}
              />
            )}

            {panel === 'hide' && (
              <div className="mt-3 rounded-xl bg-[#f6efe2] p-3 text-sm">
                <p>{t.hideQuestion(name)}</p>
                <div className="mt-3 flex gap-2">
                  <button type="button" disabled={busy} onClick={() => setOpen(null)} className={`${plainButton} flex-1`}>
                    {t.cancel}
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setActive(product, false)}
                    className={`${dangerButton} flex-1`}
                  >
                    {busy ? t.saving : t.hide}
                  </button>
                </div>
              </div>
            )}

            {panel === null && (
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setOpen({ id: product.id, panel: 'price' })}
                  className={`${plainButton} flex-1`}
                >
                  {t.price}
                </button>
                <button type="button" onClick={() => onEdit(product)} className={`${plainButton} flex-1`}>
                  {t.edit}
                </button>
                {product.active ? (
                  <button
                    type="button"
                    onClick={() => setOpen({ id: product.id, panel: 'hide' })}
                    className={`${plainButton} flex-1`}
                  >
                    {t.hide}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setActive(product, true)}
                    className={`${plainButton} flex-1`}
                  >
                    {busy ? t.saving : t.show}
                  </button>
                )}
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
