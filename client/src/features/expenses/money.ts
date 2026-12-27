/** Kept local to expenses until Imran adds shared money helpers to client/src/shared/utils. */

const MAX_SANTIM = 1_000_000_000 // same limit as the server (expenses.controller.ts)

/** 150000 -> "1,500", 4050 -> "40.50". Works on whole numbers, so no rounding errors. */
export function santimToBirr(santim: number): string {
  const birr = Math.floor(santim / 100).toLocaleString('en-US')
  const rest = santim % 100
  return rest ? `${birr}.${String(rest).padStart(2, '0')}` : birr
}

/** "1500", "1,500" or "40.5" -> santim. Undefined when it isn't a valid amount. */
export function birrToSantim(text: string): number | undefined {
  const match = /^(\d+|\d{1,3}(?:,\d{3})+)(?:\.(\d{1,2}))?$/.exec(text.trim())
  if (!match) return undefined
  const santim = Number(match[1].replaceAll(',', '')) * 100 + Number((match[2] ?? '').padEnd(2, '0'))
  return santim > 0 && santim <= MAX_SANTIM ? santim : undefined
}
