export type Lang = 'en' | 'am'

// Every word on the public website, in English and Amharic. Menu, books and opening hours live elsewhere:
// features/products (menu), data/books.ts (books), data/siteInfo.ts (hours and phone).
export const text = {
  en: {
    other: 'አማርኛ', skip: 'Skip to content', nav: { menu: 'Menu', shelf: 'Bookshelf', visit: 'Visit' },
    tag: ['Coffee House', 'Werabe, Ethiopia'], eyebrow: 'Zaintexas Coffee House · Werabe',
    h1: ['Coffee, books &', 'a place to linger.'],
    intro: 'A coffee house with bookshelves in Werabe, Ethiopia. Come in for a quick cup or stay for a few pages.',
    explore: 'Explore the menu', plan: 'Plan a visit', heroAlt: 'Inside Zaintexas: bookshelves on the wall, wooden tables and hanging bulbs',
    find: 'Find us', place: 'Main road, Werabe', where: 'On the left side, 50 m from the Ethio telecom office.', map: 'Find Ethio telecom on the map',
    hours: 'Opening hours', sampleHours: 'Sample hours. Call us before you come.', call: 'Call',
    food: 'Food & drink', foodText: 'Coffee, fresh milk and yogurt, cold drinks and pastries.', viewMenu: 'View the menu',
    shelfTag: 'The bookshelf', shelfAlt: 'The bookshelf at Zaintexas, with Amharic books on wooden shelves', caption: 'Our shelf in Werabe.',
    shelfH: ['Find a book.', 'Stay a little.'],
    shelfText: 'Browse the shelves at Zaintexas and settle in with your coffee. See a book you want? Reserve it and we will look for your message before you come.',
    toList: 'Choose a book', onShelf: 'On our shelf', reserve: 'Reserve', suggestions: 'Reading suggestions',
    suggestText: 'Books by Ethiopian and Ethiopian diaspora writers. Ask us if we have them.', surprise: 'Surprise me',
    other_: 'Another book', otherBy: 'Tell us which one', otherNote: 'There are more books on the shelf than we show here. Write the title you want, or what it looks like.', otherLabel: 'Which book?',
    sample: 'Sample menu', menuH: 'Coffee, milk & pastries', realMenu: 'Our menu', menuNote: 'Sample items and prices. Ask us for the current menu.', birr: 'birr', menuError: 'The menu did not load.', retry: 'Try again',
    back: 'Back to top', foot: 'Main road, Werabe, Ethiopia', closeBook: 'Close book details', fromShelf: 'From the bookshelf', suggestion: 'Reading suggestion', pair: 'Pair it with:',
    day: 'Which day?', today: 'Today', tomorrow: 'Tomorrow', time: 'What time of day?', parts: ['Morning', 'Afternoon', 'Evening'],
    drink: 'Drink with it', later: 'Decide when I arrive', name: 'Your name', needName: 'Write your name so we know who the book is for.', needTitle: 'Write which book you want.',
    submit: 'Reserve this book', saved: 'Saved. Now tell the coffee house.', savedText: 'Your reservation is on this phone only. Send it by text message so we can keep the book for you.',
    send: 'Send by text message', yours: 'Your books', cancel: 'Cancel', cancelled: 'Reservation cancelled.', undo: 'Undo',
    sms: (b: string, d: string, p: string, n: string, k: string) => `Hello Zaintexas. Please keep "${b}" for ${n}: ${d}, ${p.toLowerCase()}.${k ? ` With: ${k}.` : ''}`,
  },
  am: {
    other: 'English', skip: 'ወደ ይዘቱ ይሂዱ', nav: { menu: 'ሜኑ', shelf: 'መጻሕፍት', visit: 'አድራሻ' },
    tag: ['ቡና ቤት', 'ወራቤ፣ ኢትዮጵያ'], eyebrow: 'ዛይን ቴክሳስ ቡና ቤት · ወራቤ',
    h1: ['ቡና፣ መጻሕፍትና', 'ዘና የሚሉበት ቦታ።'],
    intro: 'በወራቤ የሚገኝ፣ የመጻሕፍት መደርደሪያ ያለው ቡና ቤት። ለአንድ ሲኒ ብቅ ይበሉ፤ ወይም ጥቂት ገጾች እያነበቡ ይቆዩ።',
    explore: 'ሜኑውን ይመልከቱ', plan: 'አድራሻችን', heroAlt: 'የዛይን ቴክሳስ ውስጥ፦ የመጻሕፍት መደርደሪያ፣ የእንጨት ጠረጴዛዎችና አምፖሎች',
    find: 'አድራሻ', place: 'ዋናው መንገድ፣ ወራቤ', where: 'ከኢትዮ ቴሌኮም ቢሮ 50 ሜትር፣ በግራ በኩል።', map: 'ኢትዮ ቴሌኮምን በካርታ ይፈልጉ',
    hours: 'የሥራ ሰዓት', sampleHours: 'የናሙና ሰዓት ነው። ከመምጣትዎ በፊት ይደውሉ።', call: 'ይደውሉ',
    food: 'ምግብና መጠጥ', foodText: 'ቡና፣ ትኩስ ወተትና እርጎ፣ ቀዝቃዛ መጠጦችና ኬኮች።', viewMenu: 'ሜኑውን ይመልከቱ',
    shelfTag: 'የመጻሕፍት መደርደሪያ', shelfAlt: 'በዛይን ቴክሳስ መደርደሪያ ላይ የተደረደሩ የአማርኛ መጻሕፍት', caption: 'በወራቤ ያለው መደርደሪያችን።',
    shelfH: ['መጽሐፍ ያግኙ።', 'ትንሽ ይቆዩ።'],
    shelfText: 'መደርደሪያውን ይመልከቱና ከቡናዎ ጋር ዘና ይበሉ። የሚፈልጉት መጽሐፍ አለ? ያስይዙት፤ ከመምጣትዎ በፊት መልእክትዎን እናያለን።',
    toList: 'መጽሐፍ ይምረጡ', onShelf: 'መደርደሪያችን ላይ ያሉ', reserve: 'አስይዝ', suggestions: 'ለንባብ የምንጠቁማቸው',
    suggestText: 'በኢትዮጵያውያንና በውጭ በሚኖሩ ትውልደ ኢትዮጵያውያን የተጻፉ። እንዳሉን ይጠይቁን።', surprise: 'ይምረጡልኝ',
    other_: 'ሌላ መጽሐፍ', otherBy: 'የትኛውን እንደሆነ ይንገሩን', otherNote: 'መደርደሪያው ላይ እዚህ ከሚታዩት በላይ መጻሕፍት አሉ። የሚፈልጉትን ርዕስ ወይም የመጽሐፉን መልክ ይጻፉ።', otherLabel: 'የትኛው መጽሐፍ?',
    sample: 'የናሙና ሜኑ', menuH: 'ቡና፣ ወተትና ኬክ', realMenu: 'ሜኑ', menuNote: 'እነዚህ የናሙና ምግቦች፣ መጠጦችና ዋጋዎች ናቸው። ትክክለኛውን ሜኑ ይጠይቁን።', birr: 'ብር', menuError: 'ሜኑውን መጫን አልተቻለም።', retry: 'እንደገና ይሞክሩ',
    back: 'ወደ ላይ ተመለስ', foot: 'ዋናው መንገድ፣ ወራቤ፣ ኢትዮጵያ', closeBook: 'ዝጋ', fromShelf: 'ከመደርደሪያችን', suggestion: 'የንባብ ጥቆማ', pair: 'አብሮት የሚሄደው፦',
    day: 'በየትኛው ቀን?', today: 'ዛሬ', tomorrow: 'ነገ', time: 'በየትኛው ሰዓት?', parts: ['ጠዋት', 'ከሰዓት', 'ማታ'],
    drink: 'አብሮ የሚጠጡት', later: 'ስመጣ እወስናለሁ', name: 'ስምዎ', needName: 'መጽሐፉ ለማን እንደሆነ እንድናውቅ ስምዎን ይጻፉ።', needTitle: 'የሚፈልጉትን መጽሐፍ ይጻፉ።',
    submit: 'መጽሐፉን አስይዝ', saved: 'ተመዝግቧል። አሁን ለቡና ቤቱ ያሳውቁ።', savedText: 'ያስያዙት በዚህ ስልክ ላይ ብቻ ነው ያለው። መጽሐፉን እንድናስቀምጥልዎ በአጭር መልእክት ይላኩልን።',
    send: 'በአጭር መልእክት ላክ', yours: 'ያስያዟቸው መጻሕፍት', cancel: 'ሰርዝ', cancelled: 'ተሰርዟል።', undo: 'መልስ',
    sms: (b: string, d: string, p: string, n: string, k: string) => `ሰላም ዛይን ቴክሳስ። «${b}» የሚለውን መጽሐፍ ለ${n} ያስቀምጡልኝ፦ ${d}፣ ${p}።${k ? ` ከ${k} ጋር።` : ''}`,
  },
}

export type Both = Record<Lang, string>
export const both = (en: string, am: string): Both => ({ en, am })
