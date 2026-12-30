import 'dotenv/config'
import bcrypt from 'bcryptjs'
import { prisma, pool } from '../src/shared/config/prisma'

async function main() {
  const categories = [
    { name: 'Fiction', nameAm: 'ልቦለድ' },
    { name: 'Coffee', nameAm: 'ቡና' },
    { name: 'History', nameAm: 'ታሪክ' },
  ]

  const categoryByName = new Map<string, string>()
  for (const cat of categories) {
    const row = await prisma.bookCategory.upsert({
      where: { name: cat.name },
      update: { nameAm: cat.nameAm },
      create: cat,
    })
    categoryByName.set(cat.name, row.id)
  }

  const seedBooks = [
    {
      id: '00000000-0000-4000-8000-000000000101',
      title: 'Fikir Eske Mekabir',
      titleAm: 'ፍቅር እስከ መቃብር',
      author: 'Haddis Alemayehu',
      description: 'A classic Ethiopian novel about love, class and tradition in Gojjam.',
      descriptionAm: 'በጎጃም ስለ ፍቅር፣ መደብና ባህል የሚተርክ የኢትዮጵያ ክላሲክ ልቦለድ።',
      language: 'AMHARIC' as const,
      category: 'Fiction',
      copies: 2,
    },
    {
      id: '00000000-0000-4000-8000-000000000102',
      title: 'The Coffee Book',
      author: 'Nina Luttinger & Gregory Dicum',
      description: 'The history of coffee from Ethiopian origins to the modern cup.',
      language: 'ENGLISH' as const,
      category: 'Coffee',
      copies: 1,
      digitalFormat: 'PDF' as const,
      digitalUrl: 'https://example.com/the-coffee-book.pdf',
      digitalSizeKb: 2400,
    },
    {
      id: '00000000-0000-4000-8000-000000000103',
      title: 'Dertogada',
      titleAm: 'ዴርቶጋዳ',
      author: 'Yismake Worku',
      description: 'A fast-paced Amharic thriller about a young scientist and a secret that reaches far beyond Ethiopia.',
      descriptionAm: 'ስለ አንድ ወጣት ሳይንቲስት እና ከኢትዮጵያ ባሻገር ስለሚደርስ ምስጢር የሚተርክ አጓጊ ልቦለድ።',
      language: 'AMHARIC' as const,
      category: 'Fiction',
      copies: 4,
    },
    {
      id: '00000000-0000-4000-8000-000000000104',
      title: 'The Shadow King',
      titleAm: 'የጥላው ንጉሥ',
      author: 'Maaza Mengiste',
      description: 'A novel about the women who fought in the Italian invasion of Ethiopia in 1935.',
      descriptionAm: 'በ1928 ዓ.ም. የጣሊያን ወረራ ወቅት ስለተዋጉ ሴቶች የሚተርክ ልቦለድ።',
      language: 'ENGLISH' as const,
      category: 'History',
      copies: 2,
    },
    {
      id: '00000000-0000-4000-8000-000000000105',
      title: 'Oromay',
      titleAm: 'ኦሮማይ',
      author: 'Baalu Girma',
      description: 'A landmark Amharic novel set during the Red Star campaign in Eritrea.',
      descriptionAm: 'በቀይ ኮከብ ዘመቻ ወቅት የሚፈጸም ታዋቂ የአማርኛ ልቦለድ።',
      language: 'AMHARIC' as const,
      category: 'Fiction',
      copies: 1,
    },
    {
      id: '00000000-0000-4000-8000-000000000106',
      title: 'Cutting for Stone',
      author: 'Abraham Verghese',
      description: 'Twin brothers born in an Addis Ababa mission hospital grow up through medicine, love and revolution.',
      language: 'ENGLISH' as const,
      category: 'Fiction',
      copies: 2,
    },
  ]

  for (const b of seedBooks) {
    const categoryId = categoryByName.get(b.category)
    if (!categoryId) continue
    await prisma.book.upsert({
      where: { id: b.id },
      update: {
        title: b.title,
        titleAm: b.titleAm ?? null,
        author: b.author,
        description: b.description,
        descriptionAm: b.descriptionAm ?? null,
        language: b.language,
        categoryId,
        copies: b.copies,
        digitalFormat: b.digitalFormat ?? null,
        digitalUrl: b.digitalUrl ?? null,
        digitalSizeKb: b.digitalSizeKb ?? null,
      },
      create: {
        id: b.id,
        title: b.title,
        titleAm: b.titleAm ?? null,
        author: b.author,
        description: b.description,
        descriptionAm: b.descriptionAm ?? null,
        language: b.language,
        categoryId,
        copies: b.copies,
        digitalFormat: b.digitalFormat ?? null,
        digitalUrl: b.digitalUrl ?? null,
        digitalSizeKb: b.digitalSizeKb ?? null,
      },
    })
  }

  const seedEvents = [
    {
      slug: 'coffee-ceremony',
      title: 'Coffee Ceremony Saturday',
      titleAm: 'የቡና ሥነ ሥርዓት ቅዳሜ',
      description:
        'Join us for a warm gathering at Texas Lounge. Share coffee, conversation and a memorable evening with the Worabe community. Everyone is welcome.',
      descriptionAm: 'በቴክሳስ ላውንጅ ሞቅ ያለ ዝግጅት ላይ ይቀላቀሉን። ከዎራቤ ማህበረሰብ ጋር ቡና፣ ውይይት እና የማይረሳ ጊዜ ያሳልፉ።',
      startsAt: new Date('2026-12-26T16:00:00+03:00'),
      endsAt: new Date('2026-12-26T18:00:00+03:00'),
      paid: false,
      entryPrice: 0,
    },
    {
      slug: 'book-club-fikir',
      title: 'Book Club: Fikir Eske Mekabir',
      titleAm: 'የመጽሐፍ ክበብ፡ ፍቅር እስከ መቃብር',
      description:
        'Join us for a warm gathering at Texas Lounge. Share coffee, conversation and a memorable evening with the Worabe community. Everyone is welcome.',
      descriptionAm: 'በቴክሳስ ላውንጅ ሞቅ ያለ ዝግጅት ላይ ይቀላቀሉን። ከዎራቤ ማህበረሰብ ጋር ቡና፣ ውይይት እና የማይረሳ ጊዜ ያሳልፉ።',
      startsAt: new Date('2027-01-02T15:00:00+03:00'),
      endsAt: new Date('2027-01-02T17:00:00+03:00'),
      paid: false,
      entryPrice: 0,
    },
    {
      slug: 'acoustic-night',
      title: 'Live Acoustic Night',
      titleAm: 'የቀጥታ የሙዚቃ ምሽት',
      description:
        'Join us for a warm gathering at Texas Lounge. Share coffee, conversation and a memorable evening with the Worabe community. Everyone is welcome.',
      descriptionAm: 'በቴክሳስ ላውንጅ ሞቅ ያለ ዝግጅት ላይ ይቀላቀሉን። ከዎራቤ ማህበረሰብ ጋር ቡና፣ ውይይት እና የማይረሳ ጊዜ ያሳልፉ።',
      startsAt: new Date('2027-01-09T19:00:00+03:00'),
      endsAt: new Date('2027-01-09T21:00:00+03:00'),
      paid: true,
      entryPrice: 10000,
    },
    {
      slug: 'poetry-evening',
      title: 'Poetry & Coffee Evening',
      titleAm: 'የግጥም እና የቡና ምሽት',
      description: 'An evening of poetry readings and freshly roasted coffee at Texas Lounge.',
      descriptionAm: 'በቴክሳስ ላውንጅ የግጥም እና የቡና ምሽት።',
      startsAt: new Date('2026-12-12T17:00:00+03:00'),
      endsAt: new Date('2026-12-12T19:00:00+03:00'),
      paid: false,
      entryPrice: 0,
    },
    {
      slug: 'opening-weekend',
      title: 'Opening Weekend',
      titleAm: 'የመክፈቻ ቅዳሜና እሁድ',
      description: 'Celebrating our opening weekend with friends and neighbours in Worabe.',
      descriptionAm: 'የመክፈቻ ቅዳሜና እሁድን ከዎራቤ ጎረቤቶች ጋር አከበርን።',
      startsAt: new Date('2026-12-05T14:00:00+03:00'),
      endsAt: new Date('2026-12-05T18:00:00+03:00'),
      paid: false,
      entryPrice: 0,
    },
  ]

  for (const ev of seedEvents) {
    await prisma.event.upsert({
      where: { slug: ev.slug },
      update: ev,
      create: ev,
    })
  }

  const seedPromotions = [
    {
      id: '00000000-0000-4000-8000-000000000201',
      title: 'Grand Opening Week',
      titleAm: 'የታላቅ መክፈቻ ሳምንት',
      text: '10% off Macchiato this week',
      textAm: 'በዚህ ሳምንት በማኪያቶ 10% ቅናሽ',
      whenLabel: '23–29 June 2025',
      whenLabelAm: 'ሰኔ 16–22፣ 2017',
      sortOrder: 1,
    },
    {
      id: '00000000-0000-4000-8000-000000000202',
      title: 'Fresh Dairy Mornings',
      titleAm: 'ትኩስ ወተት ጠዋት',
      text: 'Start your day with milk delivered fresh',
      textAm: 'ቀንዎን በአዲስ ወተት ይጀምሩ',
      whenLabel: 'Every day before 10:00 AM',
      whenLabelAm: 'በየቀኑ ከጠዋቱ 4:00 በፊት',
      sortOrder: 2,
    },
    {
      id: '00000000-0000-4000-8000-000000000203',
      title: 'Book Club Saturday',
      titleAm: 'የመጽሐፍ ክበብ ቅዳሜ',
      text: 'Coffee, conversation and an Ethiopian classic',
      textAm: 'ቡና፣ ውይይት እና ምርጥ መጽሐፍ',
      whenLabel: '05 July · 3:00 PM',
      whenLabelAm: 'ሰኔ 28 · 9:00',
      sortOrder: 3,
    },
  ]

  for (const promo of seedPromotions) {
    await prisma.promotion.upsert({
      where: { id: promo.id },
      update: promo,
      create: promo,
    })
  }

  // Dev-only sample accounts (skipped in production unless explicit credentials are provided).
  const isProd = process.env.NODE_ENV === 'production'
  const ownerPassword = process.env.SEED_OWNER_PASSWORD || (isProd ? '' : 'nabrim123')
  const staffPassword = process.env.SEED_STAFF_PASSWORD || (isProd ? '' : 'StaffDev123!')

  if (ownerPassword) {
    const ownerHash = await bcrypt.hash(ownerPassword, 10)
    await prisma.user.upsert({
      where: { username: 'NABRIM' },
      update: {},
      create: {
        name: 'Shop Owner',
        username: 'NABRIM',
        phone: '0911000001',
        passwordHash: ownerHash,
        role: 'OWNER',
        status: 'ACTIVE',
        active: true,
      },
    })
  }

  if (staffPassword) {
    const staffHash = await bcrypt.hash(staffPassword, 10)
    await prisma.user.upsert({
      where: { username: 'staff' },
      update: {},
      create: {
        name: 'Counter Staff',
        username: 'staff',
        phone: '0911000002',
        passwordHash: staffHash,
        role: 'EMPLOYEE',
        status: 'ACTIVE',
        active: true,
      },
    })
  }

  const seedProducts = [
    {
      id: '00000000-0000-4000-8000-000000000301',
      name: 'Macchiato',
      nameAm: 'ማኪያቶ',
      category: 'HOT_DRINKS' as const,
      priceSantim: 4000,
      description: 'Espresso softened with fresh steamed milk.',
      descriptionAm: 'በትኩስ ወተት የለሰለሰ ኤስፕሬሶ።',
      badge: 'POPULAR' as const,
      featured: true,
      sortOrder: 1,
    },
    {
      id: '00000000-0000-4000-8000-000000000302',
      name: 'Special Tea',
      nameAm: 'ልዩ ሻይ',
      category: 'HOT_DRINKS' as const,
      priceSantim: 3000,
      description: 'Fragrant tea blended with warming spices.',
      descriptionAm: 'በሙቅ ቅመማ ቅመም የተዘጋጀ ሽቶ ያለው ሻይ።',
      featured: true,
      sortOrder: 2,
    },
    {
      id: '00000000-0000-4000-8000-000000000303',
      name: 'Cappuccino',
      nameAm: 'ካፑቺኖ',
      category: 'HOT_DRINKS' as const,
      priceSantim: 5500,
      description: 'Espresso crowned with a generous milk foam.',
      descriptionAm: 'ኤስፕሬሶ ከበለጸገ የወተት አረፋ ጋር።',
      featured: false,
      sortOrder: 3,
    },
    {
      id: '00000000-0000-4000-8000-000000000304',
      name: 'Black Coffee',
      nameAm: 'ጥቁር ቡና',
      category: 'HOT_DRINKS' as const,
      priceSantim: 3000,
      description: 'Bold, smooth and freshly brewed to order.',
      descriptionAm: 'ጠንካራ፣ ለስላሳ እና አዲስ የተፈላ።',
      featured: false,
      sortOrder: 4,
    },
    {
      id: '00000000-0000-4000-8000-000000000305',
      name: 'Fresh Milk',
      nameAm: 'ትኩስ ወተት',
      category: 'DAIRY' as const,
      priceSantim: 4500,
      description: 'Fresh from nearby farms and served every day.',
      descriptionAm: 'በየቀኑ ከአካባቢው ትኩስ የሚቀርብ።',
      featured: true,
      sortOrder: 5,
    },
    {
      id: '00000000-0000-4000-8000-000000000306',
      name: 'Milk Shake',
      nameAm: 'የወተት ሼክ',
      category: 'DAIRY' as const,
      priceSantim: 7000,
      description: 'A cool, creamy blend made with fresh milk.',
      descriptionAm: 'በትኩስ ወተት የተዘጋጀ ቀዝቃዛ መጠጥ።',
      badge: 'NEW' as const,
      featured: false,
      sortOrder: 6,
    },
    {
      id: '00000000-0000-4000-8000-000000000307',
      name: 'Cheese Cake',
      nameAm: 'አይብ ኬክ',
      category: 'SNACKS' as const,
      priceSantim: 6500,
      description: 'Silky, lightly sweet and perfect with coffee.',
      descriptionAm: 'ለስላሳ እና ጣፋጭ አይብ ኬክ።',
      featured: false,
      sortOrder: 7,
    },
    {
      id: '00000000-0000-4000-8000-000000000308',
      name: 'Sambusa',
      nameAm: 'ሳምቡሳ',
      category: 'SNACKS' as const,
      priceSantim: 2500,
      description: 'Warm, crisp and freshly prepared each day.',
      descriptionAm: 'ትኩስ፣ ጥርት ያለ እና በየቀኑ የሚዘጋጅ።',
      featured: true,
      sortOrder: 8,
    },
  ]

  for (const prod of seedProducts) {
    await prisma.product.upsert({
      where: { id: prod.id },
      update: prod,
      create: prod,
    })
  }

  console.log('Seeded book categories, books, events, promotions, users, and products.')
}

main()
  .catch((err) => {
    console.error('Seed failed:', err)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
    await pool.end()
  })
