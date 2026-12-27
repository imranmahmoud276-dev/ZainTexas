import { both, type Both } from './siteText'

/** Shop details on the public website. Later source: Settings (Imran), shop profile. */
export const PHONE = '+251908090056'
export const PHONE_TEXT = '0908 090 056'

/** Sample hours. Set HOURS_ARE_SAMPLE to false once the owner confirms the real ones. */
export const HOURS_ARE_SAMPLE = true
export const hours: { days: Both; time: Both }[] = [
  { days: both('Monday to Saturday', 'ከሰኞ እስከ ቅዳሜ'), time: both('7:00 AM to 9:00 PM', 'ከጠዋቱ 1:00 እስከ ምሽቱ 3:00') },
  { days: both('Sunday', 'እሁድ'), time: both('8:00 AM to 8:00 PM', 'ከጠዋቱ 2:00 እስከ ምሽቱ 2:00') },
]
