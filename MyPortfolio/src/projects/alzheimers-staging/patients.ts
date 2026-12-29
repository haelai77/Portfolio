/** Synthetic patients for the Alzheimer's staging page, from the dissertation's formula. No real patient data is used. */

const NOISE = 0.2 // the standard deviation, as in the dissertation
const PATIENTS = 101 // one at each whole position from 0 to 100

/** Four biomarkers instead of the dissertation's eleven, in order of onset. The third falls as the disease moves on. */
export const CURVES = [
  { onset: 20, gradient: 0.5 },
  { onset: 40, gradient: 0.15 },
  { onset: 60, gradient: -0.25 },
  { onset: 80, gradient: 0.8 },
]

/** How far along the disease the patient picked out in the figure is. */
export const PICKED = 50

/** Random numbers from 0 to 1 that are the same on every visit (the mulberry32 generator). */
const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let mixed = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed
  return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32
}

/** A random number from a bell curve around 0 (Box-Muller). */
const gaussian = (random: () => number) => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random())

/** A biomarker's value without noise, at a position along the disease. */
export const sigmoid = (at: number, { onset, gradient }: (typeof CURVES)[number]) => 1 / (1 + Math.exp(-gradient * (at - onset)))

/** The stage at a position: how many onsets have been passed. */
export const stageAt = (at: number) => CURVES.filter(({ onset }) => at >= onset).length

const random = seeded(42)

/** Each biomarker's noisy reading for every patient. A patient's place in the list is their position along the disease. */
export const READINGS = CURVES.map((curve) =>
  Array.from({ length: PATIENTS }, (_, at) => sigmoid(at, curve) + NOISE * gaussian(random)),
)
