import type { Book } from '../../books'
import { both, type Both } from './siteText'

/** A book as the public website shows it. `photo` marks a book on our shelf, which can be reserved. */
export interface SiteBook {
  id: string
  title: string | null
  author: Both
  color: string
  ink: string
  note: Both
  pairing: Both
  symbol?: string
  photo?: string
  am?: boolean
}

type ShelfBook = Pick<Book, 'id' | 'title' | 'author' | 'description' | 'descriptionAm' | 'language' | 'coverUrl'>

/**
 * Sample shelf, with the same fields as the books in the database.
 * Titles were read from a photo of the real shelf. Authors are not known yet.
 */
const sampleShelf: ShelfBook[] = [
  { id: 'sifetu', title: 'ስፌቱ የቱ ጋ ነው', author: '', language: 'Amharic', coverUrl: 'zt-book-sifetu',
    description: 'An Amharic book from our shelf. Read the first pages with your coffee and see if it holds you.',
    descriptionAm: 'ከመደርደሪያችን የተወሰደ የአማርኛ መጽሐፍ። የመጀመሪያዎቹን ገጾች ከቡናዎ ጋር ያንብቡና ይሞክሩት።' },
  { id: 'mengistu', title: 'መንግሥቱ ኃ/ማርያም፦ የስደተኛው መሪ ትረካዎች', author: '', language: 'Amharic', coverUrl: 'zt-book-mengistu',
    description: 'Accounts of Mengistu Haile Mariam, who led Ethiopia until 1991 and has lived in exile since.',
    descriptionAm: 'በስደት ስለሚኖሩት የቀድሞው የኢትዮጵያ መሪ መንግሥቱ ኃይለ ማርያም የቀረቡ ትረካዎች።' },
  { id: 'hiwot', title: 'ሕይወት', author: '', language: 'Amharic', coverUrl: 'zt-book-hiwot',
    description: 'The title means “Life”. An Amharic book from our shelf, with a lone walker on an orange cover.',
    descriptionAm: 'በብርቱካናማ ሽፋኑ ላይ ብቻውን የሚራመድ ሰው ያለበት፣ ከመደርደሪያችን የተወሰደ የአማርኛ መጽሐፍ።' },
]

const covers = [
  { color: '#2c3b45', ink: '#eed29b' },
  { color: '#672f2b', ink: '#ffdcaa' },
  { color: '#354237', ink: '#f0d29b' },
]
const drinks = [both('A macchiato', 'ማኪያቶ'), both('Ethiopian coffee', 'የኢትዮጵያ ቡና'), both('Fresh milk', 'ትኩስ ወተት')]
const inAmharic = both('In Amharic', 'በአማርኛ')

function toSiteBook(b: ShelfBook, i: number): SiteBook {
  return {
    ...covers[i % covers.length],
    id: b.id,
    title: b.title,
    author: b.author ? both(b.author, b.author) : b.language === 'Amharic' ? inAmharic : both('', ''),
    note: both(b.description, b.descriptionAm ?? b.description),
    pairing: drinks[i % drinks.length],
    photo: b.coverUrl ?? 'zt-shelf-close',
    am: b.language === 'Amharic',
  }
}

/**
 * The books on our shelf. Samples for now. When the server is online, load the
 * owner's books from the database instead:
 *   return (await fetchBooks()).map(toSiteBook)      // fetchBooks: features/books/api/booksApi.ts
 */
export async function fetchShelf(): Promise<SiteBook[]> {
  return sampleShelf.map(toSiteBook)
}

/** Lets a reader ask for a book that is not listed. */
export const otherBook: SiteBook = {
  id: 'other', title: null, author: both('', ''), color: '#ddbe88', ink: '#48301e', photo: 'zt-shelf-close',
  note: both('', ''), pairing: both('Whatever you like', 'የሚወዱት ማንኛውም'),
}

/** Reading suggestions. Not on our shelf, so they stay in the code. */
export const suggestions: SiteBook[] = [
  { id: 'shadow', title: 'The Shadow King', author: both('Maaza Mengiste', 'መዓዛ መንግሥቴ'), color: '#354237', ink: '#f0d29b', symbol: 'star', note: both('A historical novel about the Ethiopian women who took up arms during the Italian invasion of 1935.', 'በ1928ቱ የጣሊያን ወረራ ወቅት መሣሪያ ስላነሱ ኢትዮጵያውያን ሴቶች የሚተርክ ታሪካዊ ልብ ወለድ።'), pairing: both('Ethiopian coffee', 'የኢትዮጵያ ቡና') },
  { id: 'wife', title: 'The Wife’s Tale', author: both('Aida Edemariam', 'አይዳ እደማርያም'), color: '#672f2b', ink: '#ffdcaa', symbol: 'letter', note: both('A granddaughter tells the story of Yetemegnu, whose long life spans a century of change in Ethiopia.', 'የልጅ ልጅ የአያቷን የየተመኙን ረጅም ሕይወትና በኢትዮጵያ የታየውን የአንድ ምዕተ ዓመት ለውጥ ትተርካለች።'), pairing: both('A macchiato', 'ማኪያቶ') },
  { id: 'heaven', title: 'The Beautiful Things That Heaven Bears', author: both('Dinaw Mengestu', 'ዲናው መንግሥቱ'), color: '#2c3b45', ink: '#eed29b', symbol: 'window', note: both('An Ethiopian shopkeeper in Washington, D.C., reflects on friendship, exile and what it means to make a home.', 'በዋሽንግተን ዲሲ የሚኖር ኢትዮጵያዊ ባለሱቅ ስለ ጓደኝነት፣ ስለ ስደትና ስለ ቤት ትርጉም ያሰላስላል።'), pairing: both('Iced black tea', 'ቀዝቃዛ ሻይ') },
  { id: 'stone', title: 'Cutting for Stone', author: both('Abraham Verghese', 'አብርሃም ቨርጊስ'), color: '#ddbe88', ink: '#48301e', symbol: 'garden', note: both('Twin brothers raised at a hospital in Addis Ababa grow up drawn to medicine, then take very different paths.', 'በአዲስ አበባ ሆስፒታል ያደጉ መንትያ ወንድማማቾች ወደ ሕክምና ይሳባሉ፤ ከዚያ የተለያየ መንገድ ይይዛሉ።'), pairing: both('A double espresso', 'ድርብ ኤስፕሬሶ') },
]
