/** The rules of the fishing game: wait for a bite, hook it in time, then reel it in without snapping the line. */

import type { Species } from './fish'
import { SPECIES } from './species'

/** `waiting` for a bite, the float goes under (`bite`), the fish is on (`reeling`), then it is `caught`. */
export type Game = {
  phase: 'waiting' | 'bite' | 'reeling' | 'caught'
  fish: Species
  /** Seconds until the next thing happens, while waiting or biting. */
  left: number
  /** Seconds this fish has been on the line. */
  fought: number
  /** How close the line is to snapping, and how far in the fish is, 0 to 1. */
  strain: number
  reeled: number
  /** What to tell the player about the one that got away. */
  news?: string
}

const BITE_SECONDS = 1.6
/** The fish's shadow comes up this long before it bites. */
export const SHADOW_SECONDS = 1.8

/** Pick a fish by how often each bites at this time of day. */
function pick(night: boolean): Species {
  const odds = SPECIES.map((s) => s.odds[night ? 1 : 0])
  let at = Math.random() * odds.reduce((a, b) => a + b)
  return SPECIES.find((_, i) => (at -= odds[i]) < 0) ?? SPECIES[0]
}

/** Put the line in the water. */
export function cast(night: boolean, news?: string): Game {
  return { phase: 'waiting', fish: pick(night), left: 2.5 + Math.random() * 4, fought: 0, strain: 0, reeled: 0, news }
}

/** The player pulls: in time it hooks the fish, too soon it scares it off. */
export function strike(game: Game, night: boolean): Game {
  if (game.phase === 'bite') return { ...game, phase: 'reeling', news: undefined }
  if (game.phase === 'waiting') return cast(night, 'Too early, you scared it off.')
  return game
}

/** Move the game on by `dt` seconds. */
export function step(game: Game, dt: number, holding: boolean, night: boolean): Game {
  const left = game.left - dt
  switch (game.phase) {
    case 'waiting':
      return left > 0 ? { ...game, left } : { ...game, phase: 'bite', left: BITE_SECONDS, news: undefined }
    case 'bite':
      return left > 0 ? { ...game, left } : cast(night, 'It got away.')
    case 'reeling': {
      const { fight } = game.fish
      const fought = game.fought + dt
      const surge = Math.max(0, Math.sin(fought * 1.9) + Math.sin(fought * 3.1) * 0.5) // it pulls in bursts
      const strain = Math.max(0, game.strain + dt * (holding ? 0.28 + surge * (0.15 + fight * 0.3) : -0.9))
      const reeled = Math.max(0, game.reeled + dt * (holding ? 0.3 - fight * 0.1 : -0.04))
      if (strain >= 1) return cast(night, 'The line snapped. Let go when it strains.')
      return { ...game, fought, strain, reeled, phase: reeled >= 1 ? 'caught' : 'reeling' }
    }
    default:
      return game
  }
}
