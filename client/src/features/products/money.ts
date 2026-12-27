/** Kept local to products until Imran adds shared money helpers to client/src/shared/utils. */

const MAX_SANTIM = 10_000_000 // same limit as the server (products.controller.ts)

/** 4000 -> "40", 4050 -> "40.50". Works on whole numbers, so no rounding errors. */
export function santimToBirr(santim: number): string {
  const birr = Math.floor(santim / 100)
  const rest = santim % 100
  return rest ? `${birr}.${String(rest).padStart(2, '0')}` : String(birr)
}

/** "40" or "40.5" -> 4000 or 4050. Undefined when it isn't a valid price. */
export function birrToSantim(text: string): number | undefined {
  const match = /^(\d{1,6})(?:\.(\d{1,2}))?$/.exec(text.trim())
  if (!match) return undefined
  const santim = Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'))
  return santim > 0 && santim <= MAX_SANTIM ? santim : undefined
}
