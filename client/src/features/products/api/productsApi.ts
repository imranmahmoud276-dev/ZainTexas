import type { MenuItem } from '../types/product.types'

/**
 * Mock data for now (items and prices from the Figma Make design).
 * Real call later: GET /api/products/public. A public route that returns
 * active products marked "show on public menu", with public fields only.
 */
const mockMenu: MenuItem[] = [
  { id: 'm1', featured: true, name: 'Macchiato', nameAm: 'ማኪያቶ', category: 'HOT_DRINKS', price: 40, badge: 'POPULAR',
    description: 'Espresso softened with fresh steamed milk.', descriptionAm: 'በትኩስ ወተት የለሰለሰ ኤስፕሬሶ።' },
  { id: 'm2', featured: true, name: 'Special Tea', nameAm: 'ልዩ ሻይ', category: 'HOT_DRINKS', price: 30,
    description: 'Fragrant tea blended with warming spices.', descriptionAm: 'በሙቅ ቅመማ ቅመም የተዘጋጀ ሽቶ ያለው ሻይ።' },
  { id: 'm3', name: 'Cappuccino', nameAm: 'ካፑቺኖ', category: 'HOT_DRINKS', price: 55,
    description: 'Espresso crowned with a generous milk foam.', descriptionAm: 'ኤስፕሬሶ ከበለጸገ የወተት አረፋ ጋር።' },
  { id: 'm4', name: 'Black Coffee', nameAm: 'ጥቁር ቡና', category: 'HOT_DRINKS', price: 30,
    description: 'Bold, smooth and freshly brewed to order.', descriptionAm: 'ጠንካራ፣ ለስላሳ እና አዲስ የተፈላ።' },
  { id: 'm5', featured: true, name: 'Fresh Milk', nameAm: 'ትኩስ ወተት', category: 'DAIRY', price: 45,
    description: 'Fresh from nearby farms and served every day.', descriptionAm: 'በየቀኑ ከአካባቢው ትኩስ የሚቀርብ።' },
  { id: 'm6', name: 'Milk Shake', nameAm: 'የወተት ሼክ', category: 'DAIRY', price: 70, badge: 'NEW',
    description: 'A cool, creamy blend made with fresh milk.', descriptionAm: 'በትኩስ ወተት የተዘጋጀ ቀዝቃዛ መጠጥ።' },
  { id: 'm7', name: 'Cheese Cake', nameAm: 'አይብ ኬክ', category: 'SNACKS', price: 65,
    description: 'Silky, lightly sweet and perfect with coffee.', descriptionAm: 'ለስላሳ እና ጣፋጭ አይብ ኬክ።' },
  { id: 'm8', featured: true, name: 'Sambusa', nameAm: 'ሳምቡሳ', category: 'SNACKS', price: 25,
    description: 'Warm, crisp and freshly prepared each day.', descriptionAm: 'ትኩስ፣ ጥርት ያለ እና በየቀኑ የሚዘጋጅ።' },
]

export async function fetchPublicMenu(): Promise<MenuItem[]> {
  return mockMenu.map((m) => ({ ...m }))
}
