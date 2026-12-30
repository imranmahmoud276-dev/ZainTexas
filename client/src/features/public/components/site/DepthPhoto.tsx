import { useEffect, useRef, type RefObject } from 'react'
import { clamp, coverRect, isStill, nearScreen, pointer, useFrame } from './motion'
import type { Picture } from './pictures'

/** What a scene may change on every frame without rendering React again. Lamp position is 0..1 inside the photo. */
export interface PhotoLight { ambient: number; lamp: number; x: number; y: number; focusX?: number; focusY?: number }

const VERTEX = 'attribute vec2 p; varying vec2 v; void main(){ v=vec2(p.x*.5+.5,.5-p.y*.5); gl_Position=vec4(p,0.,1.); }'

/*
 * The photo is moved per pixel by its depth map, so near things slide past far things.
 * The same map gives each point a direction, so a lamp can light it. `m` blends to the
 * next photo with a ring that spreads like a drop in a cup.
 */
const FRAGMENT = `
precision mediump float;
varying vec2 v;
uniform sampler2D a, ad, b, bd;
uniform vec4 ra, rb;
uniform vec2 look, box;
uniform vec4 light;
uniform float m, hasB;
vec2 dig(sampler2D d, vec2 q){
  vec2 s = q;
  for (int i = 0; i < 5; i++) s = q + look * (texture2D(d, s).r - .45);
  return s;
}
vec3 lit(vec3 c, sampler2D d, vec2 q){
  if (abs(light.x - 1.) < .01 && light.y < .01) return c;
  vec2 e = vec2(.03, 0.);
  float h = texture2D(d, q).r;
  vec3 n = normalize(vec3(h - texture2D(d, q + e.xy).r, h - texture2D(d, q + e.yx).r, .16));
  vec3 to = vec3((light.zw - q) * vec2(1., 1.2), .3);
  float far = length(to.xy);
  float glow = max(dot(n, normalize(to)), 0.) * exp(-far * far * 7.);
  vec3 sum = c * light.x * mix(vec3(.8, .9, 1.06), vec3(1.), light.x) + c * vec3(1.42, 1.2, .86) * glow * light.y;
  return sum - max(sum - .72, 0.) * .62; // bright paper keeps its print
}
void main(){
  vec2 q = v;
  float ring = 0.;
  if (m > 0. && m < 1.) {
    vec2 c = (v - .5) * box / min(box.x, box.y);
    float r = length(c), edge = m * 1.5 - r;
    ring = smoothstep(-.02, .22, edge);
    q += c / max(r, .001) * sin(edge * 34.) * .022 * exp(-abs(edge) * 6.);
  }
  vec2 qa = dig(ad, (q - ra.xy) / ra.zw);
  vec3 color = lit(texture2D(a, qa).rgb, ad, qa);
  if (hasB > .5 && m > 0.) {
    vec2 qb = dig(bd, (q - rb.xy) / rb.zw);
    color = mix(color, lit(texture2D(b, qb).rgb, bd, qb), m >= 1. ? 1. : ring);
  }
  gl_FragColor = vec4(color, 1.);
}`

type Loaded = { picture: Picture; photo: WebGLTexture; depth: WebGLTexture }

function start(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' })
  if (!gl) return null
  const shader = (type: number, source: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, source); gl.compileShader(s); return s }
  const program = gl.createProgram()
  gl.attachShader(program, shader(gl.VERTEX_SHADER, VERTEX))
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FRAGMENT))
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0)
  const at = (name: string) => gl.getUniformLocation(program, name)
  const places = { ra: at('ra'), rb: at('rb'), look: at('look'), box: at('box'), light: at('light'), m: at('m'), hasB: at('hasB') }
  ;['a', 'ad', 'b', 'bd'].forEach((name, i) => gl.uniform1i(at(name), i))
  const texture = async (src: string) => {
    const img = new Image()
    img.src = src
    await img.decode()
    const t = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img)
    for (const [key, value] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, key, value)
    return t
  }
  const cache = new Map<string, Promise<Loaded>>()
  const get = (picture: Picture) => {
    let found = cache.get(picture.src)
    if (!found) cache.set(picture.src, found = Promise.all([texture(picture.src), texture(picture.depth)]).then(([photo, depth]) => ({ picture, photo, depth })))
    return found
  }
  return { gl, places, get }
}

/**
 * A photo you can look around in. Follows the pointer or the tilt of the phone, and drifts a little by itself.
 * Changing `picture` ripples to the next one. The plain photo stays underneath for phones without WebGL.
 */
export default function DepthPhoto({ picture, alt, className = '', focus = [.5, .5], depth = .04, light, eager }: {
  picture: Picture; alt: string; className?: string; focus?: readonly [number, number]; depth?: number; light?: RefObject<PhotoLight>; eager?: boolean
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const scene = useRef<ReturnType<typeof start>>(null)
  const shown = useRef<Loaded>(null)
  const next = useRef<Loaded>(null)
  const wanted = useRef(picture)
  const turn = useRef(0)
  const drawn = useRef('')
  const nearby = useRef(!!eager)

  const request = () => {
    const s = scene.current
    if (!s || !nearby.current) return
    const target = wanted.current
    s.get(target).then(loaded => {
      if (wanted.current !== target || scene.current !== s) return
      if (!shown.current) { shown.current = loaded; canvas.current?.classList.add('is-on') }
      else if (loaded !== shown.current) {
        // A new wish in the middle of a ripple: finish the running one first.
        if (next.current && turn.current > .5) shown.current = next.current
        next.current = loaded; turn.current = 0
      }
      drawn.current = ''
    }, () => { /* the plain photo underneath stays */ })
  }

  useEffect(() => {
    const el = canvas.current!
    scene.current = start(el)
    shown.current = null
    const lost = (e: Event) => { e.preventDefault(); scene.current = null; el.classList.remove('is-on') }
    el.addEventListener('webglcontextlost', lost)
    const seen = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { nearby.current = true; request(); seen.disconnect() } }, { rootMargin: '600px' })
    seen.observe(el)
    return () => { seen.disconnect(); el.removeEventListener('webglcontextlost', lost); scene.current = null }
  }, [])
  useEffect(() => { wanted.current = picture; request() }, [picture])

  useFrame((now, dt) => {
    const el = canvas.current, s = scene.current, from = shown.current
    if (!el || !s || !from || !nearScreen(el, 0)) return
    const { gl, places } = s
    const w = el.clientWidth, h = el.clientHeight, ratio = Math.min(devicePixelRatio, matchMedia('(pointer: coarse)').matches ? 1.4 : 1.6, 1900 / Math.max(w, h))
    const W = Math.round(w * ratio), H = Math.round(h * ratio)
    if (!W || !H) return
    if (el.width !== W || el.height !== H) { el.width = W; el.height = H; gl.viewport(0, 0, W, H); drawn.current = '' }
    const still = isStill()
    if (next.current) {
      turn.current = still ? 1 : Math.min(1, turn.current + dt / 1.1)
      if (turn.current >= 1) { shown.current = next.current; next.current = null; turn.current = 0 }
    }
    const x = still ? 0 : clamp(pointer.x + Math.sin(now * .45) * .28, -1, 1) * depth
    const y = still ? 0 : clamp(pointer.y + Math.cos(now * .37) * .22, -1, 1) * depth * .6
    const l = light?.current ?? { ambient: 1, lamp: 0, x: .5, y: .5 }
    const aimed = [l.focusX ?? focus[0], l.focusY ?? focus[1]] as const
    const key = [x, y, l.ambient, l.lamp, l.x, l.y, aimed[0], aimed[1]].map(n => n.toFixed(4)).join() + turn.current + shown.current!.picture.src
    if (key === drawn.current) return
    drawn.current = key
    const place = (p: Picture) => {
      const r = coverRect(w, h, p.w, p.h, aimed), grow = 1 + depth * 1.3
      return [r.x / w - r.w / w * (grow - 1) * aimed[0], r.y / h - r.h / h * (grow - 1) * aimed[1], r.w / w * grow, r.h / h * grow] as const
    }
    const bind = (unit: number, t: WebGLTexture) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t) }
    const a = shown.current!, b = next.current
    bind(0, a.photo); bind(1, a.depth); bind(2, (b ?? a).photo); bind(3, (b ?? a).depth)
    gl.uniform4f(places.ra, ...place(a.picture))
    gl.uniform4f(places.rb, ...place((b ?? a).picture))
    gl.uniform2f(places.look, x, y)
    gl.uniform2f(places.box, w, h)
    gl.uniform4f(places.light, l.ambient, l.lamp, l.x, l.y)
    gl.uniform1f(places.m, turn.current)
    gl.uniform1f(places.hasB, b ? 1 : 0)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  })

  return <div className={`depth ${className}`}>
    <img src={picture.src} alt={alt} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} style={{ objectPosition: `${focus[0] * 100}% ${focus[1] * 100}%` }} />
    <canvas ref={canvas} aria-hidden="true" />
  </div>
}
