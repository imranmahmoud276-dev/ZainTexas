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

export type ProductBadge = 'POPULAR' | 'NEW'

/** What the owner manages, and what the POS sells. */
export interface Product {
  id: string
  name: string
  nameAm: string
  category: ProductCategory
  /** Whole santim: 4000 = 40.00 ETB. */
  priceSantim: number
  description: string
  descriptionAm: string
  badge?: ProductBadge
  featured: boolean
  showOnPublicMenu: boolean
  sortOrder: number
  /** false = hidden from the POS and the menu. Products are never deleted. */
  active: boolean
  createdAt: string
  updatedAt: string
}

export interface ProductInput {
  name: string
  nameAm: string
  category: ProductCategory
  priceSantim: number
  description: string
  descriptionAm: string
  /** null = no badge. */
  badge: ProductBadge | null
  featured: boolean
  showOnPublicMenu: boolean
}

export interface PriceChange {
  id: string
  /** null for the first price, set when the product was added. */
  beforeSantim: number | null
  afterSantim: number
  changedBy: string
  changedAt: string
}
