import { useEffect, useMemo, useState } from 'react'
import { createProduct, fetchAllProducts, updateProduct } from '../api/productsApi'
import ProductForm from '../components/ProductForm'
import ProductList from '../components/ProductList'
import { errorBox, input, primaryButton } from '../styles'
import { useProductText } from '../text'
import type { Product, ProductCategory, ProductInput } from '../types/product.types'

/**
 * OWNER ONLY. Lives at /app/products behind <RequireRole role="OWNER">,
 * which Imran adds in App.tsx. The real protection is on the server.
 */
type Mode = { kind: 'list' } | { kind: 'add' } | { kind: 'edit'; product: Product }

/** Same order as the server: category, then menu position. */
function sorted(products: Product[], categories: string[]): Product[] {
  return [...products].sort(
    (a, b) =>
      categories.indexOf(a.category) - categories.indexOf(b.category) ||
      a.sortOrder - b.sortOrder ||
      a.name.localeCompare(b.name),
  )
}

/** Only the fields the owner changed (see updateProduct). */
function changedFields(product: Product, form: ProductInput): Partial<ProductInput> {
  const before: ProductInput = { ...product, badge: product.badge ?? null }
  return Object.fromEntries(
    Object.entries(form).filter(([key, value]) => value !== before[key as keyof ProductInput]),
  )
}

export default function ProductsPage() {
  const { t } = useProductText()
  const [products, setProducts] = useState<Product[]>([])
  const [status, setStatus] = useState<'loading' | 'failed' | 'ready'>('loading')
  const [mode, setMode] = useState<Mode>({ kind: 'list' })
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<ProductCategory | ''>('')
  const [showHidden, setShowHidden] = useState(true)

  function load(isCancelled: () => boolean) {
    fetchAllProducts()
      .then((list) => {
        if (isCancelled()) return
        setProducts(list)
        setStatus('ready')
      })
      .catch(() => !isCancelled() && setStatus('failed'))
  }

  useEffect(() => {
    let cancelled = false
    load(() => cancelled)
    return () => {
      cancelled = true
    }
  }, [])

  function retry() {
    setStatus('loading')
    load(() => false)
  }

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase()
    return sorted(products, Object.keys(t.categories)).filter(
      (p) =>
        (showHidden || p.active) &&
        (!category || p.category === category) &&
        (!q || `${p.name} ${p.nameAm}`.toLowerCase().includes(q)),
    )
  }, [products, search, category, showHidden, t])

  async function update(product: Product, changes: Parameters<typeof updateProduct>[1]) {
    const updated = await updateProduct(product.id, changes)
    setProducts((list) => list.map((p) => (p.id === updated.id ? updated : p)))
  }

  async function handleSave(form: ProductInput) {
    if (mode.kind === 'edit') {
      await update(mode.product, changedFields(mode.product, form))
    } else {
      const created = await createProduct(form)
      setProducts((list) => [...list, created])
    }
    setMode({ kind: 'list' })
  }

  if (mode.kind !== 'list') {
    return (
      <ProductForm
        product={mode.kind === 'edit' ? mode.product : undefined}
        onSave={handleSave}
        onCancel={() => setMode({ kind: 'list' })}
      />
    )
  }

  const activeCount = products.filter((p) => p.active).length

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t.title}</h1>
          {status === 'ready' && (
            <p className="mt-1 text-sm text-[#4a2c1d]">{t.counts(activeCount, products.length - activeCount)}</p>
          )}
        </div>
        <button type="button" onClick={() => setMode({ kind: 'add' })} className={primaryButton}>
          {t.add}
        </button>
      </div>

      {status === 'loading' && <p className="text-sm text-[#4a2c1d]">{t.loading}</p>}
      {status === 'failed' && (
        <p role="alert" className={errorBox}>
          {t.loadFailed}{' '}
          <button type="button" onClick={retry} className="font-semibold underline">
            {t.retry}
          </button>
        </p>
      )}

      {status === 'ready' && (
        <>
          <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.search}
              aria-label={t.search}
              className={input}
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ProductCategory | '')}
              aria-label={t.category}
              className={input}
            >
              <option value="">{t.allCategories}</option>
              {Object.entries(t.categories).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <label className="flex min-h-12 items-center gap-3 text-sm text-[#4a2c1d]">
            <input
              type="checkbox"
              checked={showHidden}
              onChange={(e) => setShowHidden(e.target.checked)}
              className="size-5 accent-[#4a2c1d]"
            />
            {t.showHidden}
          </label>

          {visible.length === 0 ? (
            <p className="py-8 text-center text-[#4a2c1d]">{products.length === 0 ? t.empty : t.noMatch}</p>
          ) : (
            <ProductList
              products={visible}
              onEdit={(product) => setMode({ kind: 'edit', product })}
              onSavePrice={(product, priceSantim) => update(product, { priceSantim })}
              onSetActive={(product, active) => update(product, { active })}
            />
          )}
        </>
      )}
    </div>
  )
}
