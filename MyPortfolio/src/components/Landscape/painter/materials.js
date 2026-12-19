/* What the land is made of. A layer holds one material a pixel, and only gets its colours later, so a change of colours needs no new
   painting. Also the distances, speeds and small tools every part of the land shares. */

export const CLEAR = 255,
  TONES = 16,
  LEAF = 33,
  BARK = 49,
  SAIL = 65,
  SCRUB = 81,
  RIM = 32,
  FALL = SCRUB + 34, // falling water, after everything the boat and the climbers are made of
  SNOW = FALL + 1, // lying snow, in four steps from its sunlit top to its shade; only ever given in colouring, never painted
  clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
  ease = (a, b, v) => {
    const t = clamp((v - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)
  }

/* Layers from far to near, then the boat. deep: how strong its colour is; mist: how tall and how thick the bank at its feet;
   fine: how many of its own pixels fit across one painted pixel. Far hills are small, so on the usual grid they look coarse. */
export const RANGES = [
  { deep: 0.08, fine: 2, drop: 0, mist: [0.07, 0.9] },
  { deep: 0.22, fine: 2, drop: 1, mist: [0.075, 0.85] },
  { deep: 0.44, fine: 2, drop: 3, mist: [0.07, 0.75] },
  { deep: 0.8, fine: 1, drop: 8, mist: [0.07, 0.6] },
  { deep: 1, fine: 1, drop: 33 },
  { deep: 1, fine: 1, drop: 45 },
]

/* What gets tidied: the tones it covers, how many it is cut down to, how much its contrast is raised, and how much a pixel counts
   against each of its eight neighbours. Rock keeps more of itself than leaves do, as averaging blurs its cracks. */
const ROCK = { from: 0, to: TONES, tones: 6, contrast: 1.15, self: 5 },
  LEAVES = { from: LEAF, to: LEAF + 16, tones: 5, contrast: 1.25, self: 2 },
  isBark = (v) => v >= BARK && v < SAIL,
  kindOf = (v) => (v < ROCK.to ? ROCK : v >= LEAVES.from && v < LEAVES.to ? LEAVES : null)

/* Tidy a layer. Pixel art reads in clusters: patches of one flat tone with no strays. Average each pixel with its neighbours, drop it
   to a few tones, then let any with too little company join the patch around it. Bark only drops to a few tones. */
function cluster(t, W, H) {
  const out = t.slice()
  for (let y = 1; y < H - 1; y++)
    for (let x = 1; x < W - 1; x++) {
      const o = y * W + x,
        v = t[o],
        kind = kindOf(v)
      if (isBark(v)) out[o] = BARK + Math.round((v - BARK) / 3) * 3
      if (!kind) continue
      const { from, to, tones, contrast, self } = kind
      let sum = 0,
        n = 0
      for (let j = -1; j <= 1; j++)
        for (let i = -1; i <= 1; i++) {
          const q = t[o + j * W + i],
            w = i || j ? 1 : self
          if (q >= from && q < to) {
            sum += (q - from) * w
            n += w
          }
        }
      const tone = clamp((sum / n - 7.5) * contrast + 7.5, 0, 15) / 15
      out[o] = from + Math.round((Math.round(tone * (tones - 1)) / (tones - 1)) * 15)
    }
  for (let pass = 0; pass < 3; pass++)
    for (let y = 1; y < H - 1; y++)
      for (let x = 1; x < W - 1; x++) {
        const o = y * W + x,
          v = out[o],
          a = out[o - 1],
          b = out[o + 1],
          c = out[o - W],
          d = out[o + W],
          same = (v === a) + (v === b) + (v === c) + (v === d)
        if (!kindOf(v) || same > 1 || (same && (v === a || v === b) && pass)) continue
        if (same && v < ROCK.to) continue // a crack is a thin line, so one neighbour is company enough
        out[o] = a === b ? a : c === d ? c : a === c || a === d ? a : b === c || b === d ? b : same ? v : a
      }
  tidyBark(out, W, H)
  return out
}

/* Smooth speckle out of bark: a lone pixel one tone away from the pixels either side of it joins them, so lit ridges and
   shaded flanks read as clean runs, while dark furrows (further off) and lines of one tone (with company, even
   corner to corner) stay. */
function tidyBark(t, W, H) {
  for (let y = 1; y < H - 1; y++)
    for (let x = 1; x < W - 1; x++) {
      const o = y * W + x,
        v = t[o]
      if (!isBark(v)) continue
      const a = t[o - 1],
        b = t[o + 1],
        c = t[o - W],
        d = t[o + W],
        near = (q) => isBark(q) && Math.abs(q - v) <= 3
      if ([o - W - 1, o - W + 1, o + W - 1, o + W + 1].some((q) => t[q] === v)) continue // part of a slanting line of grain, which must stay
      if (a === b && c !== v && d !== v && near(a)) t[o] = a
      else if (c === d && a !== v && b !== v && near(c)) t[o] = c
    }
}

/* Work out f(x, y) on a coarse grid and blend between: smooth noise looks the same and costs far less. */
export function spread(W, H, step, f) {
  const w = Math.ceil(W / step) + 2,
    h = Math.ceil(H / step) + 2,
    g = new Float32Array(w * h),
    out = new Float32Array(W * H)
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) g[j * w + i] = f(i * step, j * step)
  for (let y = 0, o = 0; y < H; y++) {
    const j = (y / step) | 0,
      v = y / step - j,
      p = j * w
    for (let x = 0; x < W; x++, o++) {
      const i = (x / step) | 0,
        u = x / step - i,
        a = p + i
      out[o] = (g[a] * (1 - u) + g[a + 1] * u) * (1 - v) + (g[a + w] * (1 - u) + g[a + w + 1] * u) * v
    }
  }
  return out
}

/* How many painted pixels a wide picture's top and sides take to fade out into the page. */
export const brim = (W) => Math.max(6, Math.round(W * 0.014))
/* Where the foot of a picture W wide thins into the page at column x: the shares of its height at which that starts, and
   at which nothing of the picture is left. In the middle that is the last rows. Toward each side of a wide (`calm`)
   picture it starts far sooner and is over well above the bottom, so the bottom corners go very gradually and are all
   page. On the left it is measured from about where the side panel ends. */
export const reach = (x, W, calm) => {
  const near = calm ? clamp(1 - Math.min(W - 1 - x, x - W * 0.09) / (W * 0.3), 0, 1) : 0
  return [0.74 - 0.08 * near * near, 1 - 0.2 * near]
}
export const MIST = 12 // how many steps of thickness mist has

/* Speed of each range when the boat sails, far to near, in picture pixels a second. */
export const SPEED = [0.12, 0.28, 0.65, 1.3, 2.5]

/* Cut a layer down to the part that has paint on it, and tidy its pixels. `left` is where the layer's own left edge lies in the
   world. A layer on a `fine` grid is cut along whole painted pixels; its w and h still count its own. */
export function cut(t, P, H, left, tidy = true, fine = 1) {
  let x0 = P,
    x1 = -1,
    y0 = H,
    y1 = -1
  for (let y = 0, o = 0; y < H; y++)
    for (let x = 0; x < P; x++, o++)
      if (t[o] !== CLEAR) {
        if (x < x0) x0 = x
        if (x > x1) x1 = x
        if (y < y0) y0 = y
        y1 = y
      }
  x0 -= x0 % fine
  y0 -= y0 % fine
  const whole = (v) => Math.max(0, Math.ceil(v / fine) * fine),
    w = whole(x1 - x0 + 1),
    h = whole(y1 - y0 + 1),
    out = new Uint8Array(w * h)
  for (let y = 0; y < h; y++) out.set(t.subarray((y0 + y) * P + x0, (y0 + y) * P + x0 + w), y * w)
  return { x: left + x0 / fine, y: y0 / fine, w, h, fine, t: tidy ? cluster(out, w, h) : out }
}

/* Whether range k is painted at all. A wide (`calm`) view has them all. On a narrow one, a phone's, they would stack up into a
   wall of cliffs with no sky left over it, so only the far hills, the great cliffs and the rocks in front are. */
export const kept = (calm, k) => calm || k === 0 || k > 2

/* Where the next piece of range k comes after the last, as a part of the view. */
export const GAPS = [
  [0.07, 0.16],
  [0.15, 0.27],
  [0.2, 0.36],
  [0.5, 0.8],
  [0.85, 1.35],
]
