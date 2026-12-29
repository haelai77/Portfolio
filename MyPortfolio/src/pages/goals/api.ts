/** The goals part of the API. It does all the counting: the page only draws what it's given. */

import { API, call, getJson } from '@utils/api'

export type Often = 'day' | 'week' | '2 weeks' | 'month' | 'quarter' | 'once'

export type Action = {
  id: string
  text: string
  type: 'habit' | 'todo' | 'goal'
  when: string // its timing in words, such as "Weekly" or "By June", or nothing
  often: Often
  due: string | null // its last day, for one with a date
}

/** One of the eight squares. A private one, for a visitor, is only a name. */
export type Area = {
  name: string
  sign: string // its Chinese character
  private: boolean
  aim: { text: string; when: string } | string | null // a string is the id of one of its own actions
  actions: Action[]
}

/** One past day, week or month. */
export type Bar = { label: string; done: number; total: number }

/** Visitors get the first five. Consistency is an average, so it has no `done` or `total`. */
export type Ring = {
  name: string
  done: number | null
  total: number | null
  share: number | null // 0 to 1, or null with nothing to count yet
  expected: number | null // the share that should be done by now
  note?: string | null
  per?: 'days' | 'weeks' | 'months' | null // what `history` is in
  history?: Bar[]
  actions?: string[]
}

/** How a habit went over the last four weeks. `missed` is in a row, up to now. */
export type Habit = { id: string; done: number; out_of: number; missed: number }

/** Everything that changes with a tick. */
export type Progress = {
  today: string
  started: boolean
  done: string[]
  yesterday: { day: string; actions: string[]; done: string[] }
  rings: Ring[]
  habits: Habit[] // most often missed first
}

/** Mine come with my progress; a visitor's with the day and the rings' totals. */
export type Goals = { year: number; goal: string; areas: Area[] } & (
  | { progress: Progress }
  | { progress?: undefined; today: string; rings: Ring[] }
)

export type Tick = { action: string; day: string; done: boolean }

/** Requests go one at a time, in the order they were asked for. So quick ticks can't overtake each other, and an older answer
 *  never replaces a newer one. */
let last: Promise<unknown> = Promise.resolve()
function inTurn<T>(ask: () => Promise<T>): Promise<T> {
  const answer = last.then(ask)
  last = answer.catch(() => {})
  return answer
}

export const loadGoals = (loggedIn: boolean) =>
  inTurn(() => getJson<Goals>(loggedIn ? '/api/goals' : '/api/public/goals'))

export const sendTick = ({ action, day, done }: Tick) =>
  inTurn(async (): Promise<Progress> => (await call('/api/goals/ticks', { action, day, done: String(done) })).json())

/** The coming week as a file, for an AI to plan from. */
export const WEEK_PLAN = `${API}/api/goals/plan`
