export type ProductCategory = 'HOT_DRINKS' | 'DAIRY' | 'SNACKS' | 'BOTTLED'
export type ProductBadge = 'POPULAR' | 'NEW'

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
  active: boolean
  createdAt: string
  updatedAt: string
}

export type NewProduct = Pick<Product, 'name' | 'nameAm' | 'category' | 'priceSantim'> &
  Partial<Pick<Product, 'description' | 'descriptionAm' | 'featured' | 'showOnPublicMenu'>> & {
    badge?: ProductBadge | null
  }

/** badge: null removes the badge. */
export type ProductUpdate = Partial<NewProduct> & { active?: boolean }

export interface PriceChange {
  id: string
  /** null for the first price, set when the product was added. */
  beforeSantim: number | null
  afterSantim: number
  changedBy: string
  changedAt: string
}
