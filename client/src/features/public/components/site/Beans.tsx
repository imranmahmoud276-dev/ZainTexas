import { useEffect, useRef } from 'react'
import { image } from './pictures'
import { isPhone, isStill, mix, nearScreen, useFrame } from './motion'

interface Bean { x: number; y: number; z: number; vx: number; vy: number; angle: number; spin: number; kind: number }
const KINDS = 6
/** Beans close to the eyes keep to the sides, so the title stays easy to read. */
const fallAt = (z: number) => {
  if (z >= .6) return Math.random()
  const edge = Math.random() * (isPhone() ? .06 : .2)
  return Math.random() < .5 ? edge : 1 - edge
}

/** Coffee beans falling past the title into the cup: some behind the letters, some close to your eyes. Push them away with the pointer. */
export default function Beans({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null), back = useRef<HTMLCanvasElement>(null), near = useRef<HTMLCanvasElement>(null), cup = useRef<HTMLImageElement>(null)
  const beans = useRef<Bean[]>([])
  const sprites = useRef<HTMLCanvasElement[][]>([])
  const hand = useRef({ x: -999, y: -999 })
  const scroll = useRef(0)

  useEffect(() => {
    const count = innerWidth < 700 ? 30 : 58
    beans.current = Array.from({ length: count }, (_, i) => {
      const z = i % 7 === 0 ? mix(.3, .5, Math.random()) : mix(.8, 2.4, Math.random())
      return { x: fallAt(z), y: Math.random() * 1.2 - .2, z, vx: 0, vy: 0, angle: Math.random() * 7, spin: Math.random() * 2 - 1, kind: i % KINDS }
    })
    const strip = new Image()
    strip.src = image('beans')
    strip.decode().then(() => {
      // Sharp, soft and very soft copies: drawing small and enlarging is a cheap blur that works on every phone.
      const size = strip.height
      sprites.current = Array.from({ length: KINDS }, (_, k) => [size, 34, 14].map(s => {
        const c = document.createElement('canvas'); c.width = c.height = s
        const pad = s === size ? 0 : s * .12
        c.getContext('2d')!.drawImage(strip, k * size, 0, size, size, pad, pad, s - pad * 2, s - pad * 2)
        return c
      }))
    }, () => { /* no beans, the cup stays */ })
  }, [])

  useFrame((_, dt) => {
    const el = root.current, far = back.current, close = near.current
    if (!el || !far || !close || !sprites.current.length || !nearScreen(el, 0)) return
    const box = el.getBoundingClientRect(), w = el.clientWidth, h = el.clientHeight
    const ratio = Math.min(devicePixelRatio, 1.5)
    const contexts = [far, close].map(c => {
      if (c.width !== Math.round(w * ratio) || c.height !== Math.round(h * ratio)) { c.width = Math.round(w * ratio); c.height = Math.round(h * ratio) }
      const g = c.getContext('2d')!
      g.setTransform(ratio, 0, 0, ratio, 0, 0); g.clearRect(0, 0, w, h)
      return g
    })
    const still = isStill()
    const pushed = still ? 0 : (scroll.current - box.top) / h; scroll.current = box.top
    const mouth = cup.current!, mx = mouth.offsetLeft, my = mouth.offsetTop + mouth.offsetHeight * .2, mw = mouth.offsetWidth * .3
    for (const b of beans.current) {
      const size = (w < 700 ? 40 : 62) / b.z
      if (!still) {
        b.vx *= 1 - dt * 2.2; b.vy *= 1 - dt * 2.2
        const dx = b.x * w - hand.current.x, dy = b.y * h - hand.current.y, d = Math.hypot(dx, dy)
        if (d < 150 && d > 1) { b.vx += dx / d * dt * 4.5; b.vy += dy / d * dt * 4.5; b.spin += dt * 6 * Math.sign(dx) }
        b.spin = mix(b.spin, Math.sign(b.spin) * .8, dt)
        b.y += (.13 / b.z + b.vy) * dt + pushed * .34 / b.z
        b.x += b.vx * dt
        b.angle += b.spin * dt
        const mid = b.z > .8 && b.z < 1.7
        if (mid && b.y * h > h * .3) b.x = mix(b.x, (mx + Math.sin(b.kind * 9.1 + b.z * 7) * mw) / w, dt * 2.2 * (b.y * h) / my) // drawn to the cup
        if ((mid && b.y * h > my + 14) || b.y > 1.15) { b.y = -.12; b.x = fallAt(b.z); b.vx = b.vy = 0 }
        if (b.y < -.25) b.y = 1.1
      }
      const g = contexts[b.z < .6 ? 1 : 0]
      g.save()
      g.translate(b.x * w, b.y * h); g.rotate(b.angle)
      g.globalAlpha = b.z > 1.7 ? .75 : 1
      g.drawImage(sprites.current[b.kind][b.z < .6 ? 2 : b.z > 1.7 ? 1 : 0], -size / 2, -size / 2, size, size)
      g.restore()
    }
  })

  return <div ref={root} className="pour" onPointerMove={e => { const b = root.current!.getBoundingClientRect(); hand.current = { x: e.clientX - b.left, y: e.clientY - b.top } }} onPointerLeave={() => { hand.current = { x: -999, y: -999 } }}>
    <canvas ref={back} aria-hidden="true" />
    {children}
    <img ref={cup} src={image('cup')} alt="" className="cup" loading="lazy" width="609" height="522" />
    <canvas ref={near} aria-hidden="true" />
  </div>
}
