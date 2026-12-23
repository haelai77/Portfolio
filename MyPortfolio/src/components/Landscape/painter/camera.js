/* The fishing game's close-up: the camera moves in on the boat, so every painted pixel gets bigger. */

import { clamp, ease } from './materials.js'
import { page } from './page.js'

const SECONDS = 0.7 // to move in, or back out
const level = ({ W, H }) => (W < H ? 0.51 : 0.64) // how far down the view the boat floats: higher on a phone, where the words below need room
let wanted = 0, // 1 to be close
  middle = 0.5, // the middle of what can be seen, as a part of the picture's width
  aside = null // where the picture is painted while the camera is in, before it is enlarged onto the page

/* Ask to move in, to look at the middle given, or to move back out. */
export function look({ close, middle: at }) {
  wanted = close ? 1 : 0
  middle = at ?? middle
}

/* Move the camera on by `dt` seconds, or at once. */
export function move(s, dt, still) {
  const by = still ? 1 : dt / SECONDS
  s.zoom = s.ready && s.ink === undefined ? clamp((s.zoom ?? wanted) + (wanted ? by : -by), 0, 1) : 0
}

/* What the camera takes in once it is `f` of the way in: how much it enlarges, and the top left corner, in painted pixels.
   All the way in, a painted pixel is a whole number of screen pixels, so they stay even. */
function frame(s, f) {
  const { big, W, H, bases, boats: [{ mid, size }] } = s,
    most = Math.round((big * Math.min(H * 0.155, W / 7.4)) / size) / big,
    z = most ** f,
    part = (z - 1) / (most - 1),
    from = (is, at, all) => Math.round(clamp(is - (is + (at - is) * part) / z, 0, all - all / z) * big) / big // keeps the view inside the picture
  return { z, x: from(mid, W * middle + size * most * 0.6, W), y: from(bases[5], H * level(s), H) }
}

/* Where the fishing float and the top of the robot's hat are, or will be once the camera stops, as fractions of the view. */
export function spots(s) {
  const { z, x, y } = frame(s, wanted),
    [{ float, hat }] = s.boats,
    seen = (a, b) => [((a - x) * z) / s.W, ((b - y) * z) / s.H]
  return { float: seen(float, s.bases[5]), hat: seen(...hat) }
}

/* With the camera in, have what comes next painted aside, and only the part of it the camera takes in: the rest would be
   work for nothing, and most of the picture is out of sight. Returns the view, for `closeUp` to end it with. */
export function aim(s) {
  const view = frame(s, ease(0, 1, s.zoom)),
    { g, out } = page
  if (aside?.canvas.width !== out.width || aside.canvas.height !== out.height) aside = new OffscreenCanvas(out.width, out.height).getContext('2d')
  aside.save()
  aside.beginPath()
  aside.rect(view.x * s.big, view.y * s.big, Math.ceil(out.width / view.z), Math.ceil(out.height / view.z))
  aside.clip()
  Object.assign(page, { g: aside, out: aside.canvas })
  return { ...view, g, out }
}

/* Enlarge what has been painted aside onto the page, and have what comes next drawn there to the same scale, which is
   returned. The page's state is saved first, for the caller to restore. */
export function closeUp(s, { z, x, y, g, out }) {
  aside.restore()
  Object.assign(page, { g, out })
  g.imageSmoothingEnabled = false
  g.drawImage(aside.canvas, x * s.big, y * s.big, out.width / z, out.height / z, 0, 0, out.width, out.height)
  g.save()
  g.setTransform(z, 0, 0, z, Math.round(-x * s.big * z), Math.round(-y * s.big * z)) // between screen pixels, seams would show
  return z
}
