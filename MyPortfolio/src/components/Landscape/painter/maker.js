/* Paints land away from the painter, so the picture never stutters: its own part of the opening view when asked for it, and after
   that each piece of land ahead of the boat. */

import { JOBS, ahead, landscape } from './land.js'

/* Answer one request from the painter, on the line between the two. */
function make({ data: { seed, k, i, W, H, shore, calm, job } }) {
  if (k === undefined) {
    const land = landscape(seed, W, H, calm, JOBS[job])
    return this.postMessage(
      { seed, W, H, land },
      [...land.pieces, ...(land.boats ?? [])].map((p) => p.t.buffer),
    )
  }
  const piece = ahead(seed, k, i, W, H, shore)
  this.postMessage({ seed, k, i, W, H, piece }, [piece.t.buffer, ...piece.veils.map((v) => v.m.buffer)])
}

onmessage = ({ data: line }) => {
  line.onmessage = make
}
