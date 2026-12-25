export type ProductCategory = 'HOT_DRINKS' | 'DAIRY' | 'SNACKS' | 'BOTTLED'

/** What the public menu shows. Never includes costs, recipes or audit fields. */
export interface MenuItem {
  id: string
  name: string
  nameAm: string
  category: ProductCategory
  /** ETB. Comes from the owner's product prices, never hard-coded in pages. */
  price: number
  description: string
  descriptionAm: string
  badge?: 'POPULAR' | 'NEW'
  /** Shown in "From our menu" on the public Home page. */
  featured?: boolean
}
