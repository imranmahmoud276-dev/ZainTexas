/**
 * Mock content from the Figma Make design until the backend exists.
 * Later sources:
 * - promotions: owner Promotions page → e.g. GET /api/promotions/active (not assigned yet)
 * - events:     owner Events page     → e.g. GET /api/events (not assigned yet)
 * - shop info:  Settings (Imran)      → shop profile
 */

export interface Promotion {
  id: string
  title: string
  titleAm: string
  text: string
  textAm: string
  when: string
  whenAm: string
}

export const promotions: Promotion[] = [
  {
    id: 'p1',
    title: 'Grand Opening Week',
    titleAm: 'የታላቅ መክፈቻ ሳምንት',
    text: '10% off Macchiato this week',
    textAm: 'በዚህ ሳምንት በማኪያቶ 10% ቅናሽ',
    when: '23–29 June 2025',
    whenAm: 'ሰኔ 16–22፣ 2017',
  },
  {
    id: 'p2',
    title: 'Fresh Dairy Mornings',
    titleAm: 'ትኩስ ወተት ጠዋት',
    text: 'Start your day with milk delivered fresh',
    textAm: 'ቀንዎን በአዲስ ወተት ይጀምሩ',
    when: 'Every day before 10:00 AM',
    whenAm: 'በየቀኑ ከጠዋቱ 4:00 በፊት',
  },
  {
    id: 'p3',
    title: 'Book Club Saturday',
    titleAm: 'የመጽሐፍ ክበብ ቅዳሜ',
    text: 'Coffee, conversation and an Ethiopian classic',
    textAm: 'ቡና፣ ውይይት እና ምርጥ መጽሐፍ',
    when: '05 July · 3:00 PM',
    whenAm: 'ሰኔ 28 · 9:00',
  },
]

export interface PublicEvent {
  id: string
  title: string
  titleAm: string
  day: string
  month: string
  year: string
  time: string
  entry: string
  /** Paid events get the gold badge, free ones the green badge. */
  paid: boolean
  description: string
  descriptionAm: string
}

export const upcomingEvents: PublicEvent[] = [
  {
    id: 'coffee-ceremony',
    title: 'Coffee Ceremony Saturday',
    titleAm: 'የቡና ሥነ ሥርዓት ቅዳሜ',
    day: '28',
    month: 'JUN',
    year: '2025',
    time: '4:00–6:00 PM',
    entry: 'Free entry',
    paid: false,
    description:
      'Join us for a warm gathering at Texas Lounge. Share coffee, conversation and a memorable evening with the Worabe community. Everyone is welcome.',
    descriptionAm: 'በቴክሳስ ላውንጅ ሞቅ ያለ ዝግጅት ላይ ይቀላቀሉን። ከዎራቤ ማህበረሰብ ጋር ቡና፣ ውይይት እና የማይረሳ ጊዜ ያሳልፉ።',
  },
  {
    id: 'book-club-fikir',
    title: 'Book Club: Fikir Eske Mekabir',
    titleAm: 'የመጽሐፍ ክበብ፡ ፍቅር እስከ መቃብር',
    day: '05',
    month: 'JUL',
    year: '2025',
    time: '3:00–5:00 PM',
    entry: 'Free entry',
    paid: false,
    description:
      'Join us for a warm gathering at Texas Lounge. Share coffee, conversation and a memorable evening with the Worabe community. Everyone is welcome.',
    descriptionAm: 'በቴክሳስ ላውንጅ ሞቅ ያለ ዝግጅት ላይ ይቀላቀሉን። ከዎራቤ ማህበረሰብ ጋር ቡና፣ ውይይት እና የማይረሳ ጊዜ ያሳልፉ።',
  },
  {
    id: 'acoustic-night',
    title: 'Live Acoustic Night',
    titleAm: 'የቀጥታ የሙዚቃ ምሽት',
    day: '12',
    month: 'JUL',
    year: '2025',
    time: '7:00–9:00 PM',
    entry: 'ETB 100',
    paid: true,
    description:
      'Join us for a warm gathering at Texas Lounge. Share coffee, conversation and a memorable evening with the Worabe community. Everyone is welcome.',
    descriptionAm: 'በቴክሳስ ላውንጅ ሞቅ ያለ ዝግጅት ላይ ይቀላቀሉን። ከዎራቤ ማህበረሰብ ጋር ቡና፣ ውይይት እና የማይረሳ ጊዜ ያሳልፉ።',
  },
]

export const pastEvents = [
  { id: 'poetry', title: 'Poetry & Coffee Evening', date: '14 June 2025', photo: 1 },
  { id: 'opening', title: 'Opening Weekend', date: '07 June 2025', photo: 0 },
]

export const shop = {
  address: 'Worabe, Siltʼe, Ethiopia',
  phone: '+251 911 234 567',
  phoneHref: 'tel:+251911234567',
  /** Replace with the shop's exact Google Maps link. */
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Worabe%2C%20Ethiopia',
  hours: [
    { days: 'Monday–Saturday', daysAm: 'ሰኞ–ቅዳሜ', time: '7:00 AM–9:00 PM' },
    { days: 'Sunday', daysAm: 'እሁድ', time: '8:00 AM–8:00 PM' },
  ],
}
