import { useRef } from 'react'
import { isStill, nearScreen, step, useFrame } from './motion'

/** The three brown stripes painted around the walls of the shop. They run out along the wall as you arrive. */
export function Stripes() {
  const root = useRef<HTMLDivElement>(null)
  useFrame(() => {
    const el = root.current
    if (!el || !nearScreen(el)) return
    const top = el.getBoundingClientRect().top / innerHeight
    ;[...el.children].forEach((bar, i) => { (bar as HTMLElement).style.transform = `scaleX(${isStill() ? 1 : step(1.02 - i * .1, .5 - i * .1, top)})` })
  })
  return <div ref={root} className="stripes" aria-hidden="true"><i /><i /><i /></div>
}

/** The black zigzag from the wall inside, with its double cream line. It slides sideways as you scroll. */
export function Zigzag() {
  const root = useRef<HTMLDivElement>(null)
  useFrame(() => {
    const el = root.current
    if (!el || isStill() || !nearScreen(el)) return
    const top = el.getBoundingClientRect().top / innerHeight
    ;(el.firstElementChild as SVGElement).style.transform = `translate3d(${((top - 1) * 240).toFixed(1)}px,0,0)`
  })
  return <div ref={root} className="zigzag" aria-hidden="true">
    <svg width="100%" height="130"><defs><pattern id="zt-zigzag" width="120" height="130" patternUnits="userSpaceOnUse">
      <path d="M-10 78 60 8l70 70v44L60 52l-70 70Z" fill="#1d1b1a" />
      <path d="M-10 88 60 18l70 70M-10 112 60 42l70 70" fill="none" stroke="#f1e6cf" strokeWidth="3" />
    </pattern></defs><rect width="100%" height="130" fill="url(#zt-zigzag)" /></svg>
  </div>
}
