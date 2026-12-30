export const ADDIS_ABABA_TZ = 'Africa/Addis_Ababa'

const addisDateFmt = new Intl.DateTimeFormat('en-CA', {
  timeZone: ADDIS_ABABA_TZ,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

/** Returns YYYY-MM-DD in Africa/Addis_Ababa (UTC+3, no DST). */
export function getAddisDateString(date = new Date()): string {
  return addisDateFmt.format(date)
}

/**
 * Returns UTC [start, end) bounds for a business day in Africa/Addis_Ababa.
 * Defaults to today in Addis Ababa when dateStr is omitted.
 */
export function getAddisDayRange(dateStr?: string): { start: Date; end: Date } {
  const target = dateStr && /^\d{4}-\d{2}-\d{2}$/.test(dateStr) ? dateStr : getAddisDateString()
  const start = new Date(`${target}T00:00:00+03:00`)
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000)
  return { start, end }
}
