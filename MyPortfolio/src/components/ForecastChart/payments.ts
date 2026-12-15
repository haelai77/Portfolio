/** Recurring payments from the forecast, ready for the chart, the hover card and the list. */
import type { Forecast } from '@utils/pennypinch/api'
import { money } from '@utils/pennypinch/money'

/** One expected payment, at x days from as_of. */
export type PaymentMarker = {
  x: number
  day: string // ISO date
  payee: string // readable, e.g. "Countrywide Residential Letting" or "Credit (incoming)"
  shortName: string // for the label on the chart, e.g. "Countrywide"
  amount: number // signed: negative is money out
  big: boolean // named on the chart and listed one per row (see BIG_SHARE)
  accountId: number | null
}

// A payment is big if it's at least this share of the largest one in the forecast. Relative, not
// a £ line, so the public preview (which uses the same rule) gives nothing away about amounts.
const BIG_SHARE = 0.1
const SHORT_NAME_CHARS = 14

/** "to countrywide residential letting" → "Countrywide Residential Letting". A payee that is
 *  just the bank's word for the payment ("credit") says which way the money goes instead. */
function payeeName(payee: string, amount: number): string {
  const name = payee.replace(/^(to|from) /, '').replace(/\b\w/g, (c) => c.toUpperCase())
  if (['Credit', 'Debit'].includes(name)) return `${name} (${amount > 0 ? 'incoming' : 'outgoing'})`
  return name
}

/** The first words of a payee that fit on the chart: "Countrywide Residential…" → "Countrywide". */
function shortName(payee: string): string {
  let short = ''
  for (const word of payee.split(' ')) {
    if (short && short.length + word.length + 1 > SHORT_NAME_CHARS) break
    short = short ? `${short} ${word}` : word
  }
  return short
}

/** The forecast's scheduled payments, in date order. */
export function paymentMarkers(f: Forecast): PaymentMarker[] {
  const largest = Math.max(0, ...f.scheduled.map((s) => Math.abs(Number(s.amount))))
  return f.scheduled.map((s) => {
    const amount = Number(s.amount)
    const payee = payeeName(s.payee, amount)
    return {
      x: Math.round((Date.parse(s.day) - Date.parse(f.as_of)) / 86_400_000),
      day: s.day,
      payee,
      shortName: shortName(payee.replace(/ \(.*\)$/, '')),
      amount,
      big: Math.abs(amount) >= BIG_SHARE * largest,
      accountId: s.account_id,
    }
  })
}

/** A payee's small payments over the forecast: the first one's date, how many, and their total. */
export type SmallPayments = { payee: string; day: string; count: number; total: number; accountId: number | null }

/** Small payments grouped by payee, soonest first: "Fusion House", next Mon 21 Dec, 4 payments,
 *  −£75.20 in total. */
export function groupSmall(markers: PaymentMarker[]): SmallPayments[] {
  const groups = new Map<string, SmallPayments>()
  for (const m of markers.filter((m) => !m.big)) {
    const g = groups.get(m.payee) ?? { payee: m.payee, day: m.day, count: 0, total: 0, accountId: m.accountId }
    g.count += 1
    g.total += m.amount
    groups.set(m.payee, g)
  }
  return [...groups.values()].sort((a, b) => a.day.localeCompare(b.day))
}

/** A signed amount with its pence: "−£915.00", "+£3,113.58". */
export function signedMoney(amount: number, currency = 'GBP'): string {
  const text = money(Math.abs(amount), currency)
  return `${amount < 0 ? '−' : '+'}${text}`
}
