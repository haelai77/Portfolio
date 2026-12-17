/** Types for random.js, so the page can share the painter's random numbers. */

export function rng(seed: string | number, part?: string): (() => number) & { skip: (n: number) => void }
export function noise(seed: string | number): {
  n: (x: number, y?: number, z?: number) => number
  fbm: (x: number, y?: number, z?: number, octaves?: number) => number
}
