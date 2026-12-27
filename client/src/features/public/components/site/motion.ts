import { useEffect, useRef, useSyncExternalStore } from 'react'

/*
 * One clock for everything that moves on the public website.
 * Scenes register a frame function with useFrame(); nothing runs while the tab is hidden,
 * and nothing moves by itself when the visitor asked for less motion or paused it.
 */

type Frame = (now: number, dt: number) => void
const frames = new Set<Frame>()
let request = 0
let last = 0

/** Pointer (or phone tilt) from -1 to 1, softened. Read it inside a frame function. */
export const pointer = { x: 0, y: 0 }
const aim = { x: 0, y: 0 }
const touch = matchMedia('(pointer: coarse)')
let scrolled = 0
let speed = 0

/** Same width as the phone rules in site.css. */
export const isPhone = () => innerWidth <= 800
/** How quickly a scene follows the scroll. A finger expects the picture to stay under it, a wheel likes it softer. */
export const follow = (dt: number, soft: number) => 1 - Math.exp(-dt * (touch.matches ? 26 : soft))

function loop(now: number) {
  const dt = Math.min(.05, (now - last) / 1000 || .016)
  last = now
  const k = 1 - Math.exp(-dt * 4)
  if (touch.matches) {
    // There is no mouse on a phone, so scrolling itself makes you look around, on top of tilting.
    speed += ((scrollY - scrolled) / innerHeight / Math.max(dt, .008) - speed) * k
    scrolled = scrollY
    aim.x = clamp1(tilt.x + Math.sin(scrollY / innerHeight * 2.6) * .85)
    aim.y = clamp1(tilt.y + speed * .8)
  }
  pointer.x += (aim.x - pointer.x) * k
  pointer.y += (aim.y - pointer.y) * k
  frames.forEach(f => f(now / 1000, dt))
  request = frames.size && !document.hidden ? requestAnimationFrame(loop) : 0
}
const wake = () => { if (!request && frames.size && !document.hidden) request = requestAnimationFrame(loop) }

const onMove = (e: PointerEvent) => { if (!touch.matches) { aim.x = e.clientX / innerWidth * 2 - 1; aim.y = e.clientY / innerHeight * 2 - 1 } }
const clamp1 = (n: number) => Math.max(-1, Math.min(1, n))
const tilt = { x: 0, y: 0 }
const onTilt = (e: DeviceOrientationEvent) => {
  if (e.gamma === null || e.beta === null) return
  tilt.x = clamp1(e.gamma / 28); tilt.y = clamp1((e.beta - 45) / 32)
}

export function useFrame(frame: Frame) {
  const latest = useRef(frame)
  useEffect(() => { latest.current = frame })
  useEffect(() => {
    const run: Frame = (now, dt) => latest.current(now, dt)
    if (!frames.size) {
      addEventListener('pointermove', onMove, { passive: true })
      addEventListener('deviceorientation', onTilt)
      document.addEventListener('visibilitychange', wake)
    }
    frames.add(run)
    wake()
    return () => {
      frames.delete(run)
      if (frames.size) return
      removeEventListener('pointermove', onMove)
      removeEventListener('deviceorientation', onTilt)
      document.removeEventListener('visibilitychange', wake)
    }
  }, [])
}

/* ----- Less motion: the phone's own setting, or the pause button in the footer ----- */

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let paused = false
try { paused = localStorage.getItem('zt-still') === '1' } catch { /* private mode */ }
const listeners = new Set<() => void>()
const tell = () => listeners.forEach(l => l())

export const isStill = () => paused || reduced.matches
export function setPaused(value: boolean) {
  paused = value
  try { localStorage.setItem('zt-still', value ? '1' : '0') } catch { /* private mode: this visit only */ }
  tell()
}
export const useStill = () => useSyncExternalStore(l => {
  listeners.add(l); reduced.addEventListener('change', l)
  return () => { listeners.delete(l); reduced.removeEventListener('change', l) }
}, isStill)
export const systemStill = () => reduced.matches

/* ----- Small maths ----- */

export const clamp = (n: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n))
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
/** 0 before `from`, 1 after `to`, smooth in between. */
export const step = (from: number, to: number, n: number) => { const t = clamp((n - from) / (to - from)); return t * t * (3 - 2 * t) }

/** How far a tall section has been scrolled through, 0 to 1. */
export function progressOf(el: HTMLElement) {
  const box = el.getBoundingClientRect()
  // Measured against the stage inside, whose height stays the same when a phone hides its address bar.
  return clamp(-box.top / Math.max(1, box.height - (el.firstElementChild?.clientHeight ?? innerHeight)))
}
export const nearScreen = (el: Element, margin = 100) => { const b = el.getBoundingClientRect(); return b.bottom > -margin && b.top < innerHeight + margin }

/** Where a photo lands when it covers a box, like object-fit: cover with object-position. */
export function coverRect(boxW: number, boxH: number, w: number, h: number, focus: readonly [number, number]) {
  const s = Math.max(boxW / w, boxH / h)
  return { x: (boxW - w * s) * focus[0], y: (boxH - h * s) * focus[1], w: w * s, h: h * s }
}
