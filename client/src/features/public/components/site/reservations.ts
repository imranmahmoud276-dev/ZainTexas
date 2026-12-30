/** Reservations stay on the reader's phone (localStorage) and reach the shop by text message. */
export type Reservation = { id: number; title: string; day: string; part: number; drink: string; name: string }

export const load = <T,>(key: string, fallback: T): T => { try { return JSON.parse(localStorage.getItem(key)!) ?? fallback } catch { return fallback } }
export const store = (key: string, value: unknown) => { try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* private mode: keep for this visit only */ } }

export const dayKey = (offset: number) => { const d = new Date(); d.setDate(d.getDate() + offset); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
const partEnds = [12, 18, 24] // morning, afternoon, evening
export const partOpen = (offset: number, part: number) => offset > 0 || new Date().getHours() < partEnds[part] - 1
export const firstOpenPart = (offset: number) => [0, 1, 2].find(p => partOpen(offset, p)) ?? 0
