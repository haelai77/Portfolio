/** Draws the visitor popup's little film, pixel by pixel: a wallet creaks open, a moth makes off with the only penny
 *  in it, two more follow, and the wallet snaps shut. */

export const [W, H] = [112, 64] // the picture, in its own pixels
export const LOOP = 7 // seconds

type Pen = CanvasRenderingContext2D

const LEFT = 33 // the wallet's left edge
const TOP = 36 // and the top of its pocket
const WIDE = 46
const DEEP = 23
const MOTHS = [
  { leaves: 1.1, drift: 13, sway: 9, phase: 0, size: 1, penny: true },
  { leaves: 1.9, drift: -14, sway: 6, phase: 2, size: 0.7, penny: false },
  { leaves: 2.5, drift: 4, sway: 12, phase: 4, size: 0.55, penny: false },
]

// Half a moth's wings, from the body outwards: a wing, b its edge, c a spot.
const WING = ['...aaab', '.aaaaab', 'aaaccab', 'aaaccab', 'aaaaab.', '.aaab..', '.aacb..', '..bb...']
const WING_COLOURS: Record<string, string> = { a: '#b99f76', b: '#7c6242', c: '#4b3826' }

/** One filled block. */
function box(g: Pen, colour: string, x: number, y: number, w: number, h: number) {
  g.fillStyle = colour
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
}

/** 0 to 1 as t goes from a to b, easing at both ends. */
function ease(t: number, a: number, b: number) {
  const k = Math.min(1, Math.max(0, (t - a) / (b - a)))
  return k * k * (3 - 2 * k)
}

/** How far the lid is up: it opens with a small bounce, and shuts fast. */
function lidUp(t: number) {
  const bounce = t > 0.9 ? Math.sin((t - 0.9) * 14) * 0.12 * Math.exp(-(t - 0.9) * 5) : 0
  return (ease(t, 0.5, 0.95) + bounce) * (1 - ease(t, 5.4, 5.6))
}

/** The lid, standing up behind the pocket with its dark lining showing. */
function drawLid(g: Pen, up: number) {
  const high = Math.round(15 * up)
  if (high < 1) return
  const y = TOP - high
  box(g, '#3d2114', LEFT + 1, y, WIDE - 2, high + 2)
  box(g, '#8a5433', LEFT + 2, y + 1, WIDE - 4, 2)
  box(g, '#24130c', LEFT + 2, y + 3, WIDE - 4, high)
  box(g, '#342017', LEFT + 5, y + 5, WIDE - 10, Math.max(0, high - 6)) // an empty card slot
}

/** The pocket in front: stitched leather with a brass clasp. */
function drawPocket(g: Pen) {
  box(g, '#3d2114', LEFT, TOP + 1, WIDE, DEEP - 2)
  box(g, '#3d2114', LEFT + 1, TOP, WIDE - 2, DEEP)
  box(g, '#8a5433', LEFT + 1, TOP + 1, WIDE - 2, DEEP - 2)
  box(g, '#a96c43', LEFT + 1, TOP + 1, WIDE - 2, 2)
  box(g, '#6f4128', LEFT + 1, TOP + DEEP - 5, WIDE - 2, 4)
  for (let x = LEFT + 4; x < LEFT + WIDE - 4; x += 3) {
    box(g, '#c99263', x, TOP + 4, 2, 1)
    box(g, '#a96c43', x, TOP + DEEP - 4, 2, 1)
  }
  box(g, '#3d2114', LEFT + WIDE - 14, TOP + 7, 14, 9)
  box(g, '#9c6240', LEFT + WIDE - 13, TOP + 8, 13, 7)
  box(g, '#e0b04a', LEFT + WIDE - 10, TOP + 10, 3, 3)
  box(g, '#fbe3a0', LEFT + WIDE - 10, TOP + 10, 1, 1)
}

/** A moth at (x, y), its wings folding and lifting with `beat` (0 to 1). */
function drawMoth(g: Pen, x: number, y: number, size: number, beat: number, penny: boolean) {
  const span = Math.max(2, Math.round(WING[0].length * size * (0.35 + 0.65 * beat)))
  const high = Math.round(WING.length * size)
  for (let i = 0; i < span; i++) {
    const lift = Math.round((1 - beat) * i * 0.9 - beat * i * 0.15)
    for (let j = 0; j < high; j++) {
      const letter = WING[Math.floor(j / size)]?.[Math.floor((i * WING[0].length) / span)]
      if (!letter || letter === '.') continue
      box(g, WING_COLOURS[letter], x + 1 + i, y + j - lift, 1, 1)
      box(g, WING_COLOURS[letter], x - 1 - i, y + j - lift, 1, 1)
    }
  }
  box(g, '#33261d', x, y, 1, high + 1)
  box(g, '#33261d', x - 2, y - 2, 1, 1)
  box(g, '#33261d', x + 2, y - 2, 1, 1)
  if (!penny) return
  box(g, '#8f4a22', x - 2, y + high + 2, 5, 3)
  box(g, '#8f4a22', x - 1, y + high + 1, 3, 5)
  box(g, '#d98a4e', x - 1, y + high + 2, 3, 3)
  box(g, '#ffd2a0', x - 1, y + high + 2, 1, 1)
}

/** The whole picture, `seconds` into the film. */
export function drawWallet(g: Pen, seconds: number) {
  const t = seconds % LOOP
  g.clearRect(0, 0, W, H)
  g.save()
  g.translate(0, t > 5.6 && t < 5.7 ? 1 : 0) // the snap shut
  box(g, 'rgb(0 0 0 / 0.14)', LEFT - 3, TOP + DEEP, WIDE + 6, 2)
  drawLid(g, lidUp(t))
  for (const m of MOTHS) {
    const flown = t - m.leaves
    if (flown < 0 || flown > 4) continue
    const x = LEFT + WIDE / 2 + m.drift * flown + Math.sin(flown * 2.6 + m.phase) * m.sway * Math.min(1, flown)
    const y = TOP + 3 - 17 * Math.min(1.2, flown) - 7 * flown + Math.sin(flown * 6 + m.phase) * 2.5
    drawMoth(g, x, y, m.size, 0.5 + 0.5 * Math.cos(flown * 22 + m.phase), m.penny)
  }
  for (let i = 0; i < 9; i++) {
    const age = t - 0.75 - i * 0.04 // dust, from years of not being opened
    if (age < 0 || age > 1.2) continue
    g.globalAlpha = 0.7 * (1 - age / 1.2)
    box(g, '#a89a84', LEFT + 4 + i * 5 + Math.sin(i * 9) * 5 * age, TOP - 3 - (6 + (i % 3) * 4) * age, 1 + (i % 2), 1 + (i % 2))
  }
  g.globalAlpha = 1
  drawPocket(g)
  g.restore()
}
