/** The visitor's log of what they've caught, kept in their browser: the biggest of each fish. */

import { hatch, type Fish } from './fish'
import { SPECIES } from './species'

const KEY = 'catches'

/** Species name to the seed of the biggest one caught: a seed always gives the same fish. */
export type Catches = Record<string, number>

/** The log so far. */
export function loadCatches(): Catches {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}')
  } catch {
    return {}
  }
}

/** The biggest one caught of each species, or nothing where there's none yet. */
export const biggest = (catches: Catches): (Fish | undefined)[] =>
  SPECIES.map((species) => (species.name in catches ? hatch(species, catches[species.name]) : undefined))

/** Add a catch to the log, if it's the first or the biggest of its kind. */
export function logCatch(catches: Catches, fish: Fish): Catches {
  const best = biggest(catches).find((f) => f?.name === fish.name)
  if (best && best.size >= fish.size) return catches
  const next = { ...catches, [fish.name]: fish.seed }
  localStorage.setItem(KEY, JSON.stringify(next))
  return next
}
