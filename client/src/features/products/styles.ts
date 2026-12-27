/** Same look as the shared staff area (AppLayout). Tap targets are at least 48px high. */
export const input =
  'min-h-12 w-full rounded-xl border border-[#c9a15a] bg-[#fffaf0] px-4 text-base text-[#2b1a12] placeholder:text-[#4a2c1d]/60'

const button = 'min-h-12 rounded-xl px-4 font-semibold disabled:opacity-60'
export const primaryButton = `${button} bg-[#4a2c1d] text-[#fffaf0]`
export const plainButton = `${button} border border-[#c9a15a] text-[#4a2c1d]`
export const dangerButton = `${button} bg-[#a33a2b] text-white`

export const errorBox = 'rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700'
