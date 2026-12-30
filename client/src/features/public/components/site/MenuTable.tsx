import { useEffect, useState } from 'react'
import { MENU_IS_SAMPLE, type MenuItem, type ProductCategory } from '../../../products'
import { both, text, type Both, type Lang } from '../../data/siteText'
import Beans from './Beans'
import DepthPhoto from './DepthPhoto'
import { menuPicture } from './pictures'

const categories: { id: ProductCategory; name: Both }[] = [
  { id: 'HOT_DRINKS', name: both('Coffee', 'ቡና') },
  { id: 'DAIRY', name: both('Milk & Yogurt', 'ወተትና እርጎ') },
  { id: 'BOTTLED', name: both('Cold Drinks', 'ቀዝቃዛ መጠጦች') },
  { id: 'SNACKS', name: both('Bakery', 'ኬክና ዳቦ') },
]

/** The menu. The picture beside it changes, like a drop spreading in a cup, to the drink you are looking at. */
export default function MenuTable({ lang, menu, failed, retry }: { lang: Lang; menu: MenuItem[]; failed: boolean; retry: () => void }) {
  const t = text[lang]
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    const seen = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) setActive((e.target as HTMLElement).dataset.item!) }), { rootMargin: '-52% 0px -44% 0px' })
    document.querySelectorAll('[data-item]').forEach(x => seen.observe(x))
    return () => seen.disconnect()
  }, [menu])

  return <section id="menu" aria-labelledby="menu-heading" className="menu" data-tone="tomato">
    <Beans><h2 id="menu-heading">{t.menuH}</h2></Beans>
    <div className="menu-table">
      <div className="table-photo"><DepthPhoto picture={menuPicture(menu.find(m => m.id === active))} alt="" depth={.05} className="fill" /></div>
      <div className="table-list">
        {MENU_IS_SAMPLE && <p className="lead">{t.menuNote}</p>}
        {failed && <p role="alert">{t.menuError} <button type="button" onClick={retry} className="link">{t.retry}</button></p>}
        {categories.filter(c => menu.some(m => m.category === c.id)).map(category => <div key={category.id}>
          <h3>{category.name[lang]}</h3>
          <ul>
            {menu.filter(m => m.category === category.id).map(item => <li key={item.id} data-item={item.id} className={active === item.id ? 'is-active' : ''} onPointerEnter={e => { if (e.pointerType === 'mouse') setActive(item.id) }}>
              <h4>{lang === 'am' ? item.nameAm : item.name}</h4>
              <p className="price">{item.price} {t.birr}</p>
              <p className="about">{lang === 'am' ? item.descriptionAm : item.description}</p>
            </li>)}
          </ul>
        </div>)}
      </div>
    </div>
  </section>
}
