import type { MenuItem, ProductCategory } from '../../../products'

const files = import.meta.glob<string>('../../assets/site/*.webp', { eager: true, query: '?url', import: 'default' })
/** A photo from assets/site by name, or a full link (book covers saved by the owner). */
export const image = (name: string) => files[`../../assets/site/${name}.webp`] ?? name

/** A photo with its depth map (white is near), so DepthPhoto can move around inside it. */
export interface Picture { src: string; depth: string; w: number; h: number }
const picture = (name: string, w: number, h: number): Picture => ({ src: image(name), depth: image(`${name}-depth`), w, h })

export const inside = picture('zt-inside', 1500, 1169)
export const shelfPicture = picture('zt-lampshelf', 760, 930)

const drink = (name: string, w = 600, h = 750) => picture(`menu-${name}`, w, h)
const jebena = drink('jebena', 720, 900)
const iced = drink('iced')
const milk = drink('milk')
const cake = drink('cake', 640, 480)

/** Example pictures for the sample menu, by product id. Other products show their category's picture. */
const byItem: Record<string, Picture> = {
  m1: jebena, m2: drink('macchiato'), m3: drink('espresso'), m5: drink('yogurt', 400, 362), m6: drink('latte'), m8: drink('tea'),
}
const byCategory: Record<ProductCategory, Picture> = { HOT_DRINKS: jebena, DAIRY: milk, BOTTLED: iced, SNACKS: cake }
export const menuPicture = (item?: MenuItem) => item ? byItem[item.id] ?? byCategory[item.category] : jebena
