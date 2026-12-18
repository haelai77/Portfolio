/* Works away from the painter, so the picture never stutters: paints part of the opening view's land, or its sky, then each
   piece of land ahead of the boat, and colours its share of the picture whenever that is asked for. */

import { coat } from './coat.js'
import { JOBS, ahead, landscape } from './land.js'
import { outline } from './place.js'

/* Answer one request from the painter, on the line between the two. */
function make({ data }) {
  if (data.coat) return this.postMessage(...coat(data))
  const { seed, k, i, W, H, shore, calm, job } = data
  if (job === 'sky') return this.postMessage({ seed, W, H, sky: outline(seed, W, H, calm) })
  if (k === undefined) {
    const land = landscape(seed, W, H, calm, JOBS[job])
    return this.postMessage(
      { seed, W, H, job, land },
      [...land.pieces, ...(land.boats ?? [])].map((p) => p.t.buffer),
    )
  }
  const piece = ahead(seed, k, i, W, H, shore)
  this.postMessage({ seed, k, i, W, H, piece }, [piece.t.buffer, ...piece.veils.map((v) => v.m.buffer)])
}

onmessage = ({ data: line }) => {
  line.onmessage = make
}
