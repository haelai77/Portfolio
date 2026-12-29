/** What "Plan my week" says to the AI, in front of the goals. */

import type { Planner } from './api'
import { addDays, DAYS, isBankHoliday, mondayOf, shortDate, weekday } from './days'
import { longDate } from './wording'

/** The API gives the planner's starting values; the rest is mine to add. */
export type Settings = Omit<Planner, 'rules'> & {
  rules: { text: string; on: boolean }[]
  travel: string // where I set off from
  plans: Record<string, string> // one-off plans, one on each line, by the Monday of their week
}

export type Week = 'this' | 'next'
export type DayKind = 'work' | 'off' | 'holiday' | null // off and holiday are days I'd otherwise be at work

/** The week's Monday, and the days being planned: the rest of this week, or all of the next. */
export function weekOf(today: string, week: Week) {
  const monday = addDays(mondayOf(today), week === 'next' ? 7 : 0)
  return { monday, from: week === 'next' ? monday : today, to: addDays(monday, 6) }
}

export function dayKind({ days, first, last, bank_holidays_off }: Planner['work'], day: string): DayKind {
  if (!days.includes(weekday(day))) return null
  if ((first && day < first) || (last && day > last)) return 'off'
  return bank_holidays_off && isBankHoliday(day) ? 'holiday' : 'work'
}

const list = (words: string[]) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`)
const isWeekdays = (days: number[]) => days.join() === '0,1,2,3,4'
const dayNames = (days: number[]) => (isWeekdays(days) ? 'Monday to Friday' : list(days.map((day) => DAYS[day])))

const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3))
const clock = (at: number) => `${Math.floor(at / 60)}:${String(at % 60).padStart(2, '0')}`
export const hoursLong = (hours: number) => `${hours} ${hours === 1 ? 'hour' : 'hours'}`
export const plansFor = ({ plans }: Settings, monday: string) =>
  (plans[monday] ?? '').split('\n').map((line) => line.trim()).filter(Boolean)

/** What's wrong with the settings, if anything. */
export function problemWith({ work, climbing }: Settings) {
  if (work.days.length && (!work.start || !work.end || work.end <= work.start)) return 'Work needs to end after it starts.'
  if (work.days.length && work.first && work.last && work.last < work.first) return 'The last day of work needs to be after the first.'
  const same = climbing.second === 'weekend' ? climbing.first > 4 : climbing.first === climbing.second
  return same ? 'Pick two different climbing days.' : ''
}

/** A line on each section, for while it's closed. */
export function summaries(settings: Settings, monday: string) {
  const { work, climbing, rules } = settings
  const plans = plansFor(settings, monday)
  const on = rules.filter((rule) => rule.on).length
  const days = isWeekdays(work.days) ? 'Mon to Fri' : work.days.map((day) => DAYS[day].slice(0, 3)).join(', ')
  const hours = work.start && work.end ? `${clock(minutes(work.start))} to ${clock(minutes(work.end))}` : 'no hours set'
  return {
    plans: plans.length > 1 ? `${plans.length} plans: ${plans.join(' ')}` : (plans[0] ?? 'None yet'),
    work: work.days.length ? [days, hours, work.commute ? `${work.commute} min commute` : ''].filter(Boolean).join(', ') : 'No workdays',
    climbing: `${DAYS[climbing.first]}, and ${climbing.second === 'weekend' ? 'Saturday or Sunday' : DAYS[climbing.second]}, ${hoursLong(climbing.hours)}`,
    rules: on ? `${on} ${on === 1 ? 'rule' : 'rules'} on` : 'None on',
  }
}

export type Words = { opening: string; parts: { heading: string; lines: string[] }[] }

export function planWords(settings: Settings, today: string, week: Week): Words {
  const { work, climbing, travel, rules } = settings
  const { monday, from, to } = weekOf(today, week)
  const planned = DAYS.map((_, i) => addDays(monday, i)).filter((day) => day >= from)
  const those = (kind: DayKind) => planned.filter((day) => dayKind(work, day) === kind).map(weekday)
  const mine: string[] = []

  if (work.days.length) {
    const [start, end] = [minutes(work.start), minutes(work.end)]
    const dates = [work.first && `from ${shortDate(work.first)}`, work.last && `${work.first ? 'to' : 'until'} ${shortDate(work.last)}`]
    mine.push(`Work: ${[`${dayNames(work.days)}, ${clock(start)} to ${clock(end)}`, dates.filter(Boolean).join(' ')].filter(Boolean).join(', ')}.`)
    if (work.commute) {
      const [leave, back] = [Math.max(0, start - work.commute), Math.min(24 * 60 - 1, end + work.commute)]
      mine.push(`Commute: ${work.commute} minutes each way, so on workdays I'm busy from ${clock(leave)} to ${clock(back)}.`)
    }
    const holidays = those('holiday')
    const off = holidays.length ? ` ${list(holidays.map((day) => DAYS[day]))} ${holidays.length > 1 ? 'are bank holidays' : 'is a bank holiday'}, so I'm off.` : ''
    mine.push(`Workdays in this plan: ${dayNames(those('work')) || 'none'}.${off}`)
  }
  const days = climbing.second === 'weekend'
    ? `${DAYS[climbing.first]}, and either Saturday or Sunday, whichever has more room`
    : `${DAYS[climbing.first]} and ${DAYS[climbing.second]}`
  mine.push(`Climbing: preferably ${days}. About ${hoursLong(climbing.hours)} each time.`)
  const start = travel.trim().replace(/\.$/, '')
  mine.push(`Travel: work out the time there and back for anything away from home, and keep it free. ${start ? `I start from ${start}.` : "Ask me where I'm starting from if you don't know."}`)

  return {
    opening: `Plan my week from ${longDate(from)} to ${longDate(to)} ${to.slice(0, 4)}, using the goals in the JSON below.`,
    parts: [
      { heading: 'Already planned', lines: plansFor(settings, monday) },
      { heading: 'My week', lines: mine },
      { heading: 'How to plan it', lines: rules.filter((rule) => rule.on).map((rule) => rule.text) },
    ].filter(({ lines }) => lines.length),
  }
}

/** The words as plain text, to go in front of the JSON. */
export const asText = ({ opening, parts }: Words) =>
  [opening, ...parts.map(({ heading, lines }) => [heading, ...lines.map((line) => `- ${line}`)].join('\n'))].join('\n\n')
