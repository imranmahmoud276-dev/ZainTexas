/** Kept local to expenses until Imran adds shared date helpers to client/src/shared/utils. */

const TIME_ZONE = 'Africa/Addis_Ababa'

/** Today in Ethiopia as YYYY-MM-DD, whatever the phone's own time zone is. */
export function today(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE }).format(new Date())
}

/** First and last day of a month. 0 = this month, -1 = last month. */
export function monthRange(offset: number): { from: string; to: string } {
  const [year, month] = today().split('-').map(Number)
  const day = (monthIndex: number, dayOfMonth: number) =>
    new Date(Date.UTC(year, monthIndex, dayOfMonth)).toISOString().slice(0, 10)
  return { from: day(month - 1 + offset, 1), to: day(month + offset, 0) }
}

const locale = (lang: 'en' | 'am') => (lang === 'am' ? 'am-ET' : 'en-GB')

/** "2026-12-27" -> "Sun, 27 Dec 2026" */
export function formatDay(date: string, lang: 'en' | 'am'): string {
  return new Intl.DateTimeFormat(locale(lang), {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00Z`))
}

export function formatTime(iso: string, lang: 'en' | 'am'): string {
  return new Intl.DateTimeFormat(locale(lang), {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: TIME_ZONE,
  }).format(new Date(iso))
}
