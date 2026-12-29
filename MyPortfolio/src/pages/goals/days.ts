/** Sums with days written as "2027-01-04", kept clear of time zones and clock changes. */

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

const at = (day: string) => new Date(`${day}T00:00Z`)

export function addDays(day: string, days: number) {
  const date = at(day)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

/** 0 for Monday to 6 for Sunday. */
export const weekday = (day: string) => (at(day).getUTCDay() + 6) % 7

export const mondayOf = (day: string) => addDays(day, -weekday(day))

/** "4 January" */
export const shortDate = (day: string) =>
  at(day).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' })

/** Easter Sunday, by the usual sum (Meeus, Jones and Butcher). */
function easter(year: number) {
  const a = year % 19
  const b = Math.floor(year / 100)
  const c = year % 100
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const n = h + l - 7 * m + 114
  return `${year}-0${Math.floor(n / 31)}-${String((n % 31) + 1).padStart(2, '0')}`
}

/** Whether a day is a bank holiday in England and Wales, not counting one-offs such as a coronation. */
export function isBankHoliday(day: string) {
  const year = Number(day.slice(0, 4))
  /** The first weekdays from a date on: a holiday on a weekend moves to the next one free. */
  const weekdaysFrom = (first: string, count: number) =>
    [0, 1, 2, 3, 4].map((i) => addDays(first, i)).filter((d) => weekday(d) < 5).slice(0, count)
  const monday = (first: string) => addDays(first, -weekday(first) + (weekday(first) ? 7 : 0))
  return [
    ...weekdaysFrom(`${year}-01-01`, 1),
    addDays(easter(year), -2),
    addDays(easter(year), 1),
    monday(`${year}-05-01`),
    mondayOf(`${year}-05-31`),
    mondayOf(`${year}-08-31`),
    ...weekdaysFrom(`${year}-12-25`, 2),
  ].includes(day)
}
