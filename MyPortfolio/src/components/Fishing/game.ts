/** The rules of the fishing game, all played with one button. Press when the float goes under, hold to reel, let go before the
 *  line snaps, but not for so long that the fish gets away. Now and then the fish lunges and a mark runs round a ring: let go while it is on the gold. The first fish is a lesson. */

import type { Species } from './fish'
import { SPECIES } from './species'

/** A mark running round the ring, in laps, and the part of the ring that is gold. */
export type Lunge = { needle: number; from: number; to: number }

/** `waiting` for a bite, the float goes under (`bite`), the fish is on (`reeling`), then it is `caught` and `freed`. */
export type Game = {
  phase: 'waiting' | 'bite' | 'reeling' | 'caught' | 'freed'
  fish: Species
  /** How hard this fish fights, 0 to 1. */
  fight: number
  /** Seconds until the next thing happens, while waiting or biting. */
  left: number
  /** Seconds this fish has been on the line. */
  fought: number
  /** How close the line is to snapping, and how far in the fish is, 0 to 1. */
  strain: number
  reeled: number
  /** Seconds of reeling on a slack line until it lunges, and how many times it has. */
  calm: number
  lunges: number
  lunge?: Lunge
  /** Fish lost in a row. */
  lost: number
  /** The first fish waits for the player, and can't be lost. */
  lesson: boolean
  /** The last thing that happened, what to say about it, and how many seconds ago it was. */
  event?: 'hit' | 'miss' | 'lost' | 'snapped'
  news?: string
  since: number
}

const BITE_SECONDS = 0.8
const HOOKED = 0.15 // how far in a fish is to begin with. At 0 it gets away
const LAP_SECONDS = 1.25 // each ring on the same fish is quicker than the last
const LESSON_LAP_SECONDS = 3
const LAPS = 1 // how long the ring stays
const TOO_SOON = 0.15 // letting go this early in a lap was meant for the line, not the ring
/** The fish's shadow comes up this long before it bites. */
export const SHADOW_SECONDS = 1.8

const SLACK = 0.5 // the ring only comes out with less strain than this, so it never asks for the button at the same time as a red line

const calm = () => 0.6 + Math.random()

/** Pick a fish by how often each bites at this time of day. */
function pick(night: boolean): Species {
  const odds = SPECIES.map((s) => s.odds[night ? 1 : 0])
  let at = Math.random() * odds.reduce((a, b) => a + b)
  return SPECIES.find((_, i) => (at -= odds[i]) < 0) ?? SPECIES[0]
}

/** Put the line in the water. There's time to see it thrown before a shadow comes. After four lost fish, the next one is easier. */
export function cast(night: boolean, lost = 0, lesson = false): Game {
  const fish = pick(night)
  return {
    phase: 'waiting', fish, fight: lesson ? 0 : lost > 3 ? fish.fight * 0.5 : fish.fight, lost, lesson,
    left: 3.8 + Math.random() * 2.5, fought: 0, strain: 0, reeled: 0, calm: lesson ? 2 : calm(), lunges: 0, since: 0,
  }
}

/** The fish is gone, and the next one is on its way. */
const lose = (game: Game, night: boolean, news: string, event: Game['event'] = 'lost'): Game => ({ ...cast(night, game.lost + 1), event, news })
/** The fish pulls all the way out. */
const flee = (game: Game, night: boolean) => lose(game, night, 'It got away')
/** The line breaks. */
const snap = (game: Game, night: boolean) => lose(game, night, 'The line snapped', 'snapped')

/** The button goes down: in time it hooks the fish, too soon it scares it off. Before there is a fish it does nothing. */
export function press(game: Game, night: boolean): Game {
  if (game.phase === 'bite') return { ...game, phase: 'reeling', reeled: HOOKED, news: undefined, event: undefined, since: 0 }
  if (game.phase === 'waiting' && game.left < SHADOW_SECONDS && !game.lesson) return lose(game, night, 'Too early')
  return game
}

/** The button comes up. With the ring out, that is the player's one go at it. */
export function release(game: Game, night: boolean): Game {
  const { lunge } = game
  if (!lunge) return game
  if (lunge.needle < TOO_SOON) return { ...game, lunge: undefined, calm: 0.5 }
  const at = lunge.needle % 1
  if (at < lunge.from || at > lunge.to) return miss(game, night)
  const perfect = Math.abs(at - (lunge.from + lunge.to) / 2) < (lunge.to - lunge.from) * 0.18
  return {
    ...game, lunge: undefined, calm: calm(), event: 'hit', since: 0,
    strain: perfect ? 0 : game.strain * 0.6,
    reeled: Math.min(0.99, game.reeled + (perfect ? 0.2 : 0.1)),
    news: perfect ? 'Perfect. Hold again' : 'Nice. Hold again',
  }
}

/** The gold was missed, so the line takes the strain and the fish gets away a little. In the lesson the ring just comes round again. */
function miss(game: Game, night: boolean): Game {
  if (game.lesson) return { ...game, lunge: undefined, calm: 0.4, event: 'miss', news: 'Missed. Hold to try again', since: 0 }
  const strain = game.strain + 0.65
  if (strain >= 1) return snap(game, night)
  const reeled = game.reeled - 0.15
  if (reeled <= 0) return flee(game, night)
  return { ...game, lunge: undefined, calm: calm(), strain, reeled, event: 'miss', news: 'Missed. Hold again', since: 0 }
}

/** The fish lunges. The harder it fights, the less of the ring is gold. */
function lunge({ lesson, fight }: Game): Lunge {
  const from = 0.35 + Math.random() * 0.45
  return { needle: 0, from, to: from + (lesson ? 0.2 : 0.12 - fight * 0.04) }
}

/** Move the game on by `dt` seconds. */
export function step(before: Game, dt: number, holding: boolean, night: boolean, rings: boolean): Game {
  const game = { ...before, since: before.since + dt }
  if (game.since > 1.4) game.news = undefined
  const left = game.left - dt
  switch (game.phase) {
    case 'waiting':
      return left > 0 ? { ...game, left } : { ...game, phase: 'bite', left: BITE_SECONDS, event: undefined, news: undefined, since: 0 }
    case 'bite':
      return left > 0 || game.lesson ? { ...game, left } : flee(game, night)
    case 'reeling': {
      if (game.lunge) {
        const needle = game.lunge.needle + dt / (game.lesson ? LESSON_LAP_SECONDS : LAP_SECONDS * 0.93 ** (game.lunges - 1)) // nothing else moves until it's over
        return needle > (game.lesson ? 2 : LAPS) ? miss(game, night) : { ...game, lunge: { ...game.lunge, needle } }
      }
      if (rings && game.calm <= 0 && holding && game.strain < SLACK) return { ...game, lunge: lunge(game), lunges: game.lunges + 1, news: undefined }
      const { fight } = game
      const calm = game.calm - (holding && game.strain < SLACK ? dt : 0)
      const fought = game.fought + dt
      const surge = Math.max(0, Math.sin(fought * 1.9) + Math.sin(fought * 3.1) * 0.5) // it pulls in bursts
      const strain = Math.max(0, game.strain + dt * (holding ? (game.lesson ? 0.2 : 0.14) + surge * (0.06 + fight * 0.14) : -0.7))
      const reeled = Math.max(0, game.reeled + dt * (holding ? (game.lesson ? 0.2 : 0.17) - fight * 0.06 : game.lesson ? -0.02 : -0.05 - fight * 0.07))
      if (game.lesson) {
        const landed = rings && game.event !== 'hit' ? 0.7 : 1 // not until they've done the ring
        if (reeled < 1 || landed < 1) return { ...game, fought, strain: Math.min(0.97, strain), reeled: Math.min(landed, reeled), calm }
      }
      if (strain >= 1) return snap(game, night)
      if (reeled <= 0) return flee(game, night)
      if (reeled >= 1) return { ...game, phase: 'caught', reeled: 1, lost: 0, event: undefined, news: undefined, since: 0 }
      return { ...game, fought, strain, reeled, calm }
    }
    default:
      return game
  }
}
