import { useRef, useState } from 'react'
import { PHONE, PHONE_TEXT } from '../../data/siteInfo'
import { text, type Lang } from '../../data/siteText'
import DepthPhoto, { type PhotoLight } from './DepthPhoto'
import { Icon } from './Icon'
import { clamp, follow, isPhone, isStill, mix, nearScreen, progressOf, step, useFrame } from './motion'
import { image, inside } from './pictures'

/** Where the doorway is in the photo of the shop front, whose doorway is cut out. */
const DOOR = { x: .218, y: .72 }
/** Size of the room as seen through the doorway from the street. */
const ROOM = .7
const FOCUS: readonly [number, number] = [.42, .5]

/** Places the shop front on the screen. On a phone it stands below a piece of night sky, so the sign fits. */
function streetBox(w: number, h: number) {
  const tall = w / h < .8
  const width = tall ? h * .64 * 4 / 3 : Math.max(w, h * 4 / 3)
  const height = width * 3 / 4
  const left = tall ? Math.min(0, Math.max(w - width, w * .27 - DOOR.x * width)) : 0
  const top = tall ? h - height : 60
  return { width, height, left, top, doorX: left + DOOR.x * width, doorY: top + DOOR.y * height }
}

const place = (el: HTMLElement | null, transform: string, opacity?: number) => {
  if (!el) return
  el.style.transform = transform
  if (opacity !== undefined) { el.style.opacity = opacity.toFixed(3); el.style.visibility = opacity < .01 ? 'hidden' : 'visible' }
}

/** The opening. The lamps come on, and scrolling walks you from the street through the real door into the room. */
export function WalkIn({ lang }: { lang: Lang }) {
  const t = text[lang]
  const root = useRef<HTMLElement>(null), room = useRef<HTMLDivElement>(null), warm = useRef<HTMLDivElement>(null)
  const front = useRef<HTMLDivElement>(null), words = useRef<HTMLDivElement>(null), welcome = useRef<HTMLDivElement>(null)
  const at = useRef(-1)
  const light = useRef<PhotoLight>({ ambient: 1, lamp: 0, x: .66, y: .1 })
  const [on, setOn] = useState(true)

  useFrame((now, dt) => {
    const el = root.current
    if (!el || !nearScreen(el, 0)) return
    const still = isStill()
    const goal = progressOf(el)
    at.current = at.current < 0 ? goal : mix(at.current, goal, follow(dt, 8))
    // Without motion there is no walk, only two views: outside and inside.
    const p = still ? (goal < .4 ? 0 : 1) : at.current
    const e = step(0, .72, p) * .6 + clamp(p / .72) * .4
    const w = el.clientWidth, h = (el.firstElementChild as HTMLElement).clientHeight, box = streetBox(w, h)
    const zoom = 1 / (1 - .9 * e), turn = e * (2 - e)
    const x = Math.min((w / 2 - box.doorX) * turn, box.doorX * (zoom - 1))
    const y = Math.max((h / 2 - box.doorY) * turn, h - box.doorY - (box.top + box.height - box.doorY) * zoom)
    if (front.current) {
      Object.assign(front.current.style, { width: `${box.width}px`, height: `${box.height}px`, left: `${box.left}px`, top: `${box.top}px` })
      place(front.current, `translate3d(${x}px,${y}px,0) scale(${zoom})`, 1 - step(5.5, 9, zoom))
    }
    // The room is further away, so it grows more slowly, but it always fills the doorway.
    const cx = box.doorX + x, cy = box.doorY + y, reach = box.height * .295 * zoom
    const fill = Math.max(Math.min(box.width * .1 * zoom, Math.max(cx, w - cx)) / (w / 2), Math.min(reach, Math.max(cy, h - cy)) / (h / 2))
    place(room.current, `translate3d(${cx - w / 2}px,${cy - h / 2}px,0) scale(${Math.max(fill, ROOM / (1 - (1 - ROOM / 1.1) * e))})`)
    if (warm.current) warm.current.style.opacity = String((1 - e) ** 2 * .8)
    place(words.current, `translate3d(${e * w * .22}px,${-e * 60}px,0) scale(${1 + e * .9})`, 1 - step(.1, .42, p))
    place(welcome.current, `translate3d(0,${(1 - step(.62, .84, p)) * 40}px,0)`, step(.62, .82, p))

    // A phone shows a narrow part of the room, so you look along it: first the shelf, then the benches.
    light.current.focusX = isPhone() ? mix(.24, .44, step(.6, 1, p)) : undefined
    const l = light.current, k = 1 - Math.exp(-dt * (on ? 9 : 5))
    l.ambient = mix(l.ambient, on ? 1 + (1 - e) ** 2 * .45 : .2, k)
    l.lamp = mix(l.lamp, on ? 0 : 1.5, k)
    if (!still) { l.x = .66 + Math.sin(now * 1.2) * .035; l.y = .13 + Math.abs(Math.cos(now * 1.2)) * .012 }
  })

  return <section ref={root} aria-labelledby="hero-heading" className="walk" data-tone="night">
    <div className="stage">
      <div ref={room} className="layer">
        <DepthPhoto eager picture={inside} alt={t.heroAlt} focus={FOCUS} depth={.05} light={light} className="fill" />
        <div ref={warm} className="warm" />
      </div>
      <div ref={front} className="front" aria-hidden="true"><img src={image('zt-street')} alt="" fetchPriority="high" /><i className="spill" /><i className="unlit" /></div>
      <div ref={words} className="street-words">
        <h1 id="hero-heading">{t.h1[0]} <br />{t.h1[1]}</h1>
        <p>{t.heroPlace}</p>
        <div className="actions">
          <a href="#menu" className="button is-light">{t.explore}</a>
          <a href="#visit" className="link">{t.plan}</a>
        </div>
      </div>
      <div ref={welcome} className={`welcome ${on ? '' : 'is-dark'}`}>
        <h2>{t.come[0]}<br />{t.come[1]}</h2>
        <p>{t.intro}</p>
        <button type="button" className="switch" aria-pressed={on} onClick={() => setOn(!on)}><Icon name="bulb" size={22} /> {on ? t.lightOff : t.lightOn}</button>
      </div>
    </div>
  </section>
}

const FROM = 50 // metres from the Ethio telecom office

/** The way to the shop: the 50 metres from Ethio telecom, walked by scrolling. It ends where the page begins. */
export function WalkThere({ lang }: { lang: Lang }) {
  const t = text[lang]
  const root = useRef<HTMLElement>(null), street = useRef<HTMLDivElement>(null), shop = useRef<HTMLDivElement>(null)
  const metres = useRef<HTMLSpanElement>(null), far = useRef<HTMLParagraphElement>(null), here = useRef<HTMLParagraphElement>(null)
  const at = useRef(-1)

  useFrame((_, dt) => {
    const el = root.current
    if (!el || !nearScreen(el, 0)) return
    const still = isStill()
    const goal = progressOf(el)
    at.current = at.current < 0 ? goal : mix(at.current, goal, follow(dt, 7))
    const p = still ? 1 : clamp(at.current / .86)
    const left = FROM * (1 - p)
    const w = el.clientWidth, h = (el.firstElementChild as HTMLElement).clientHeight, box = streetBox(w, h)
    // True perspective: at 5 metres the shop fills the screen, at 55 it is a small lit door.
    const phone = isPhone(), eye = phone ? 9 : 5
    const near = eye / (eye + left)
    const bob = still ? 0 : Math.sin(left * 4.4) * 3.5 * clamp(left / 6) // one sway per step
    if (shop.current) Object.assign(shop.current.style, { width: `${box.width}px`, height: `${box.height}px`, left: `${box.left}px`, top: `${box.top}px` })
    if (street.current) {
      street.current.style.transformOrigin = `${box.doorX}px ${h * .62}px`
      place(street.current, `translate3d(${(w * (phone ? .46 : .4) - box.doorX) * (1 - near) }px,${bob}px,0) scale(${near})`)
    }
    if (metres.current) metres.current.textContent = String(Math.round(left))
    place(far.current, '', 1 - step(.9, .97, p))
    place(here.current, '', step(.95, 1, p))
  })

  return <section ref={root} className="walk is-way" data-tone="night" aria-hidden="true">
    <div className="stage">
      <div ref={street} className="layer">
        <div ref={shop} className="shop">
          <img className="far" src={image('zt-far')} alt="" loading="lazy" />
          <div className="shop-photo"><img className="peek" src={inside.src} alt="" loading="lazy" /><i className="warm" /><img src={image('zt-street')} alt="" loading="lazy" /></div>
          <div className="wet"><img src={image('zt-street')} alt="" loading="lazy" /></div>
        </div>
      </div>
      <p ref={far} className="metres"><span ref={metres}>{FROM}</span> {t.metres}</p>
      <p ref={here} className="metres is-here">{t.here}</p>
    </div>
  </section>
}

export function CallLink({ lang }: { lang: Lang }) {
  return <a href={`tel:${PHONE}`} className="link"><Icon name="phone" size={17} /> {text[lang].call} {PHONE_TEXT}</a>
}
