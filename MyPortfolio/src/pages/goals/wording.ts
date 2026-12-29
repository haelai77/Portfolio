/** How actions and rings are named, sorted and coloured. */

import type { Action, Often, Ring } from './api'

/** An action and the area it's in. */
export type Placed = Action & { area: string }

/** A tag's colour goes by how often its action comes round, or by it having a date. */
export type Tone = Often | 'dated'
export const toneOf = (action: Action): Tone => (action.due ? 'dated' : action.often)

export const KINDS = [
  { type: 'habit', one: 'Habit', many: 'Habits' },
  { type: 'todo', one: 'To do', many: 'To do' },
  { type: 'goal', one: 'Goal', many: 'Goals' },
] as const

const TONES: Tone[] = ['day', 'week', '2 weeks', 'month', 'quarter', 'dated', 'once']

/** The soonest first. */
export const byDate = (a: Action, b: Action) => (a.due ?? '').localeCompare(b.due ?? '')

/** The most frequent first, then by date, then those with no timing. */
export const byTiming = (a: Action, b: Action) => TONES.indexOf(toneOf(a)) - TONES.indexOf(toneOf(b)) || byDate(a, b)

/** "Tuesday 29 December" */
export const longDate = (day: string) =>
  new Date(`${day}T00:00`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })

/** Rings' colours run in the order they come, matching the time tags. An area's own ring, such as its books, is after those,
 *  and Consistency is last. */
export const ringTone = (ring: Ring, i: number) =>
  ring.total === null ? 'steady' : (['day', 'week', 'month', 'once'][i] ?? 'counted')

export const percent = (share: number) => `${Math.round(100 * share)}%`

/** How a ring stands. */
export const standing = ({ done, total, share }: Ring) =>
  total !== null ? `${done} of ${total} done` : share === null ? 'Nothing yet' : percent(share)
