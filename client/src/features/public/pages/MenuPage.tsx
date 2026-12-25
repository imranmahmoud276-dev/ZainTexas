import { useMemo, useState } from 'react'
import { fetchPublicMenu, type ProductCategory } from '../../products'
import { Badge, ErrorCard, Icon, LoadingCard } from '../components/ui'
import { useLocale } from '../locale'
import { useLoad } from '../useLoad'

const categories: { id: ProductCategory | ''; en: string; am: string }[] = [
  { id: '', en: 'All', am: 'ሁሉም' },
  { id: 'HOT_DRINKS', en: 'Hot Drinks', am: 'ትኩስ መጠጦች' },
  { id: 'DAIRY', en: 'Dairy', am: 'የወተት ተዋጽኦ' },
  { id: 'SNACKS', en: 'Snacks', am: 'መክሰስ' },
  { id: 'BOTTLED', en: 'Bottled', am: 'የታሸጉ' },
]

/** Public, read-only menu. No cart, no ordering. */
export default function MenuPage() {
  const { locale } = useLocale()
  const am = locale === 'AM'
  const { state, retry } = useLoad(fetchPublicMenu)
  const [category, setCategory] = useState<ProductCategory | ''>('')

  const items = useMemo(
    () => (state.status === 'ready' ? state.data.filter((p) => !category || p.category === category) : []),
    [state, category],
  )

  return (
    <div className="public-wrap public-page">
      <div className="public-page-hero">
        <p>{am ? 'የእኛ ዝርዝር' : 'OUR MENU'}</p>
        <h1>{am ? 'ቀላል፣ ትኩስ፣ ጣፋጭ።' : 'Simple, fresh, satisfying.'}</h1>
        <span>{am ? 'ዋጋዎች ከሱቅ ውስጥ ያለው ዝርዝር ጋር በቀጥታ ይዘምናሉ።' : 'Prices are kept in sync with our in-store menu.'}</span>
      </div>

      <div className="public-category-tabs">
        {categories.map((c) => (
          <button
            type="button"
            key={c.id || 'all'}
            className={category === c.id ? 'active' : ''}
            onClick={() => setCategory(c.id)}
          >
            {am ? c.am : c.en}
            {c.id && <small>{am ? c.en : c.am}</small>}
          </button>
        ))}
      </div>

      {state.status === 'loading' && <LoadingCard />}
      {state.status === 'error' && <ErrorCard title={am ? 'ዝርዝሩን መጫን አልተቻለም' : "Couldn't load the menu"} onRetry={retry} />}
      {state.status === 'ready' &&
        (items.length === 0 ? (
          <div className="menu-updating">
            <Icon name="coffee" size={30} />
            <h3>{am ? 'ዝርዝሩ በመዘመን ላይ ነው' : 'Menu is being updated'}</h3>
            <p>{am ? 'እባክዎ በቅርቡ እንደገና ይመልከቱ።' : 'Please check back again shortly.'}</p>
          </div>
        ) : (
          <div className="public-menu-grid full">
            {items.map((p, i) => (
              <article key={p.id}>
                <div className={`menu-photo menu-photo-${i % 4}`}>
                  <span>
                    {p.badge === 'POPULAR' ? (
                      <Badge tone="gold">{am ? 'ተወዳጅ' : 'Popular'}</Badge>
                    ) : p.badge === 'NEW' ? (
                      <Badge tone="green">{am ? 'አዲስ' : 'New'}</Badge>
                    ) : null}
                  </span>
                </div>
                <div>
                  <h3>{am ? p.nameAm : p.name}</h3>
                  <strong>{am ? p.name : p.nameAm}</strong>
                  <p>{am ? p.descriptionAm : p.description}</p>
                  <b>ETB {p.price.toFixed(2)}</b>
                </div>
              </article>
            ))}
          </div>
        ))}
    </div>
  )
}
