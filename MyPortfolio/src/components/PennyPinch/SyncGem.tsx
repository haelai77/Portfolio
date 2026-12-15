/** A small 3D gem that spins while a sync runs, changing colour each time it turns edge-on, with
 *  sparkles twinkling across whatever holds it (give that position: relative). A long hexagonal gem with a flat table front and back and six bevels each
 *  side, drawn on a canvas: each face is projected, shaded by how it faces the light and outlined.
 *  No 3D library; decorative only. */

import { useEffect, useRef } from 'react'
import './PennyPinch.css'

type Vec = [number, number, number]

// [dark, base, light] for each colour the gem cycles through: green, blue, red, gold, violet.
const COLOURS: [string, string, string][] = [
  ['#08502b', '#1fb466', '#a6f5c8'],
  ['#0d2a7a', '#3474f2', '#b8d0ff'],
  ['#6e0d1c', '#e3344d', '#ffb8c1'],
  ['#7a4708', '#e8a92a', '#ffe9a8'],
  ['#36207f', '#7f5ef2', '#d6caff'],
]
const INK = 'rgba(14, 9, 4, 0.9)'
const LIGHT = norm([-0.5, 0.65, 0.75])
const TURN = 1600 // ms per full turn
// Where sparkles twinkle over the holder, as [left %, top %, delay s].
const SPARKLES: [number, number, number][] = [
  [8, 6, 0],
  [34, 88, 0.45],
  [58, 4, 0.9],
  [82, 84, 0.25],
  [95, 18, 1.2],
  [70, 50, 0.7],
]

/** The gem's faces, each listed clockwise as seen from outside. */
const FACES: { pts: Vec[]; table: boolean }[] = (() => {
  const ring = (k: number, z: number): Vec[] =>
    [[0, 1.7], [1, 0.95], [1, -0.95], [0, -1.7], [-1, -0.95], [-1, 0.95]].map(([x, y]) => [x * k, y * k, z])
  const edge = ring(1, 0)
  const front = ring(0.56, 0.42)
  const back = ring(0.56, -0.42)
  const faces = [
    { pts: front, table: true },
    { pts: [...back].reverse(), table: true },
  ]
  for (let i = 0; i < 6; i++) {
    const j = (i + 1) % 6
    faces.push({ pts: [edge[i], edge[j], front[j], front[i]], table: false })
    faces.push({ pts: [edge[j], edge[i], back[i], back[j]], table: false })
  }
  return faces
})()

/** A vector scaled to length 1. */
function norm(v: Vec): Vec {
  const l = Math.hypot(...v)
  return [v[0] / l, v[1] / l, v[2] / l]
}

/** Mix two hex colours, t from 0 (a) to 1 (b). */
function mix(a: string, b: string, t: number): string {
  const n = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16)
  const c = [0, 1, 2].map((i) => Math.round(n(a, i) + (n(b, i) - n(a, i)) * t))
  return `rgb(${c.join(',')})`
}

/** Draw one frame: the gem turned by angle (radians). */
function draw(g: CanvasRenderingContext2D, size: number, angle: number) {
  const scale = size * 0.27
  const centre = size / 2
  const [dark, base, light] = COLOURS[Math.floor((angle + Math.PI / 2) / Math.PI) % COLOURS.length]
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const tilt = 0.12 // a slight lean back so the top bevels catch the light
  /** Turn a point about the upright axis, lean it back, and project it with a little perspective. */
  const place = ([x, y, z]: Vec): [Vec, [number, number]] => {
    const rx = x * cos + z * sin
    const rz = -x * sin + z * cos
    const ry = y * Math.cos(tilt) - rz * Math.sin(tilt)
    const fz = y * Math.sin(tilt) + rz * Math.cos(tilt)
    const p = 6 / (6 - fz)
    return [[rx, ry, fz], [centre + rx * scale * p, centre - ry * scale * p]]
  }

  g.clearRect(0, 0, size, size)
  g.lineJoin = 'round'
  const faces = FACES.map((face) => {
    const placed = face.pts.map(place)
    const [a, b, c] = placed.map(([v]) => v)
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]
    const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]
    const normal = norm([v[1] * u[2] - v[2] * u[1], v[2] * u[0] - v[0] * u[2], v[0] * u[1] - v[1] * u[0]])
    const depth = placed.reduce((sum, [p]) => sum + p[2], 0) / placed.length
    return { face, normal, depth, screen: placed.map(([, s]) => s) }
  })
    .filter((f) => f.normal[2] > 0.02)
    .sort((a, b) => a.depth - b.depth)

  for (const { face, normal, screen } of faces) {
    const lit = Math.max(0, normal[0] * LIGHT[0] + normal[1] * LIGHT[1] + normal[2] * LIGHT[2])
    g.beginPath()
    screen.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
    g.closePath()
    // Faces turned to the light run from the base colour up to the light one; others sink to dark.
    const fill = lit > 0.5 ? mix(base, light, (lit - 0.5) * 1.6) : mix(dark, base, lit * 2)
    if (face.table) {
      const [x0, y0] = screen[5]
      const [x1, y1] = screen[2]
      const shade = g.createLinearGradient(x0, y0, x1, y1)
      shade.addColorStop(0, mix(base, light, Math.min(1, lit + 0.2)))
      shade.addColorStop(1, fill)
      g.fillStyle = shade
    } else {
      g.fillStyle = fill
    }
    g.fill()
    if (face.table && lit > 0.3) {
      // Two shine stripes, brighter the more squarely the table faces the light.
      g.save()
      g.clip()
      g.globalAlpha = Math.min(0.85, (lit - 0.3) * 1.4)
      g.fillStyle = '#fff'
      const xs = screen.map(([x]) => x)
      const ys = screen.map(([, y]) => y)
      const left = Math.min(...xs)
      const right = Math.max(...xs)
      const top = Math.min(...ys)
      const h = Math.max(...ys) - top
      for (const [at, width] of [[0.42, 0.16], [0.66, 0.06]]) {
        g.beginPath()
        g.moveTo(left, top + h * at)
        g.lineTo(right, top + h * (at - 0.35))
        g.lineTo(right, top + h * (at - 0.35 + width))
        g.lineTo(left, top + h * (at + width))
        g.fill()
      }
      g.restore()
    }
    g.strokeStyle = INK
    g.lineWidth = Math.max(0.8, size / 34)
    g.stroke()
  }
}

/** The spinning gem, as a canvas that keeps drawing while it is on screen. */
const SyncGem = () => {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const el = canvas.current
    const g = el?.getContext('2d')
    if (!el || !g) return
    const dpr = window.devicePixelRatio || 1
    const size = el.clientWidth
    el.width = el.height = Math.round(size * dpr)
    g.scale(dpr, dpr)
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0
    const start = performance.now()
    /** Draw the frame for now and ask for the next. */
    const tick = (now: number) => {
      const ms = now - start
      draw(g, size, still ? 0.5 : (ms / TURN) * Math.PI * 2)
      if (!still) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <>
      <canvas ref={canvas} className="sync-gem" aria-hidden="true" />
      <span className="sync-sparkles" aria-hidden="true">
        {SPARKLES.map(([left, top, delay], i) => (
          <i key={i} style={{ left: `${left}%`, top: `${top}%`, animationDelay: `${delay}s` }} />
        ))}
      </span>
    </>
  )
}

export default SyncGem
