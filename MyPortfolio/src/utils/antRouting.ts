/** Figures for the ant-colony page, from my dissertation. The table gives exact numbers for detouring; the other lines were read
 *  off its graphs, so they are right to about 1%. */

/** The five settings the genetic algorithm tunes: what it started from, and the best it found. */
export const GENES = [
  { name: 'Spread', does: 'Share of its pheromone a car passes back', start: '0.5', best: '0.171' },
  { name: 'Retention', does: 'Share that survives each transfer', start: '1', best: '0.825' },
  { name: 'Pheromone weight', does: 'b in the formula', start: '1', best: '11.532' },
  { name: 'Distance weight', does: 'c in the formula', start: '10', best: '1.305' },
  { name: 'Alpha', does: 'How strongly the best road is preferred', start: '10', best: '28.683' },
]

/** The best fitness of each generation from 1 to 99, in ten-thousandths. */
export const FITNESS = [
  100, 171, 84, 191, 170, 242, 321, 355, 348, 392, 390, 365, 357, 359, 373, 380, 388, 390, 431, 420, 402, 404, 415, 416, 444, 435, 427,
  420, 430, 444, 422, 434, 430, 447, 451, 447, 448, 448, 448, 451, 442, 447, 427, 449, 454, 460, 460, 444, 479, 459, 430, 450, 459, 454,
  450, 459, 429, 423, 440, 476, 456, 445, 455, 454, 456, 433, 442, 467, 441, 457, 453, 426, 461, 441, 441, 466, 456, 500, 483, 451, 436,
  442, 432, 452, 429, 446, 446, 438, 476, 457, 474, 434, 436, 451, 419, 441, 451, 437, 436,
]

/** How many runs in 100 ended in gridlock, by cars arriving per step. */
export const GRIDLOCK: Record<'basic' | 'signalling' | 'detouring', [arriving: number, gridlocked: number][]> = {
  basic: [[2.3, 0], [2.6, 1], [2.7, 3], [2.8, 16], [2.9, 37], [3, 71], [3.1, 100]],
  signalling: [[2.3, 0], [3.4, 1], [3.5, 5], [3.6, 19], [3.7, 66], [3.8, 98], [3.9, 100]],
  detouring: [[2.3, 0], [4, 0.1], [4.1, 4], [4.2, 87.3], [4.3, 99.1], [4.4, 99.3]],
}

/** The chance of taking a road with a warning on it over a clear one, both 60 cells from the exit: the model's own formula. */
export const joinsQueue = (warning: number, warningWeight: number, distanceWeight: number, alpha: number) => {
  const weight = (w: number) => (1 + warningWeight * w + distanceWeight * 60) ** -alpha
  return (100 * weight(warning)) / (weight(warning) + weight(0))
}
