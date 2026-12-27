import { api } from '../../../shared/api/http'
import type { MenuItem, PriceChange, Product, ProductInput } from '../types/product.types'

/**
 * Sample items and prices until the owner sends the real menu.
 * Real call later: GET /api/products/public. A public route that returns
 * active products marked "show on public menu", with public fields only.
 */
const mockMenu: MenuItem[] = [
  { id: 'm1', name: 'Ethiopian Coffee', nameAm: 'የኢትዮጵያ ቡና', category: 'HOT_DRINKS', price: 30,
    description: 'A small cup of rich black coffee to sip slowly.', descriptionAm: 'ቀስ ብለው የሚጠጡት ጥቁር ቡና በሲኒ።' },
  { id: 'm2', name: 'Macchiato', nameAm: 'ማኪያቶ', category: 'HOT_DRINKS', price: 40,
    description: 'Espresso with a spoonful of foamed milk.', descriptionAm: 'ኤስፕሬሶ ከአረፋ ወተት ጋር።' },
  { id: 'm3', name: 'Double Espresso', nameAm: 'ድርብ ኤስፕሬሶ', category: 'HOT_DRINKS', price: 50,
    description: 'Two concentrated shots served in a small cup.', descriptionAm: 'ጠንከር ያለ ድርብ ቡና በትንሽ ሲኒ።' },
  { id: 'm4', name: 'Fresh Milk', nameAm: 'ትኩስ ወተት', category: 'DAIRY', price: 45,
    description: 'A glass of fresh milk, hot or cold.', descriptionAm: 'አንድ ብርጭቆ ወተት፣ ሙቅ ወይም ቀዝቃዛ።' },
  { id: 'm5', name: 'Yogurt', nameAm: 'እርጎ', category: 'DAIRY', price: 50,
    description: 'Thick, cool yogurt served in a glass.', descriptionAm: 'ወፍራምና ቀዝቃዛ እርጎ በብርጭቆ።' },
  { id: 'm6', name: 'Milk with Coffee', nameAm: 'ወተት በቡና', category: 'DAIRY', price: 45,
    description: 'Mostly warm milk, with a little coffee.', descriptionAm: 'ሞቅ ያለ ወተት ከጥቂት ቡና ጋር።' },
  { id: 'm7', name: 'Iced Coffee', nameAm: 'ቀዝቃዛ ቡና', category: 'BOTTLED', price: 60,
    description: 'Chilled coffee served over ice.', descriptionAm: 'በበረዶ የቀዘቀዘ ቡና።' },
  { id: 'm8', name: 'Iced Black Tea', nameAm: 'ቀዝቃዛ ሻይ', category: 'BOTTLED', price: 40,
    description: 'Black tea served over ice with lemon.', descriptionAm: 'ሻይ በበረዶና በሎሚ።' },
  { id: 'm9', name: 'Lemonade', nameAm: 'የሎሚ ጭማቂ', category: 'BOTTLED', price: 50,
    description: 'A tart, refreshing glass of lemon over ice.', descriptionAm: 'የሚያነቃቃ የሎሚ ጭማቂ በበረዶ።' },
  { id: 'm10', name: 'Butter Croissant', nameAm: 'ክሮሳንት', category: 'SNACKS', price: 70,
    description: 'A golden pastry with crisp, buttery layers.', descriptionAm: 'በቅቤ የተሠራ ጥርት ያለ ክሮሳንት።' },
  { id: 'm11', name: 'Cardamom Bun', nameAm: 'የኮረሪማ ዳቦ', category: 'SNACKS', price: 40,
    description: 'A soft bun scented with cardamom.', descriptionAm: 'የኮረሪማ መዓዛ ያለው ለስላሳ ዳቦ።' },
  { id: 'm12', name: 'Banana Bread', nameAm: 'የሙዝ ኬክ', category: 'SNACKS', price: 60,
    description: 'A thick slice to enjoy with a cup of coffee.', descriptionAm: 'ከቡና ጋር የሚበላ ወፍራም ቁራጭ።' },
]

export async function fetchPublicMenu(): Promise<MenuItem[]> {
  return mockMenu.map((m) => ({ ...m }))
}

/** Set to false once the real menu is in: the website then drops its "sample" labels. */
export const MENU_IS_SAMPLE = true

// ----- Owner only -----

/** Every product, including hidden ones. */
export async function fetchAllProducts(): Promise<Product[]> {
  const { data } = await api.get<Product[]>('/products/admin')
  return data
}

export async function createProduct(input: ProductInput): Promise<Product> {
  const { data } = await api.post<Product>('/products', input)
  return data
}

/** Send only what changed, so an old screen can't undo a price set on another phone. */
export async function updateProduct(
  id: string,
  changes: Partial<ProductInput> & { active?: boolean },
): Promise<Product> {
  const { data } = await api.patch<Product>(`/products/${encodeURIComponent(id)}`, changes)
  return data
}

export async function fetchPriceHistory(id: string): Promise<PriceChange[]> {
  const { data } = await api.get<PriceChange[]>(`/products/${encodeURIComponent(id)}/price-history`)
  return data
}
