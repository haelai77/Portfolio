/**
 * Stand-in figures for the logged-out page, built from the public preview.
 *
 * The preview carries shapes, shares, counts and timing, never amounts or names (banks are "Bank 1", "Bank 2"), so the page can
 * draw every chart and table the same way it does when signed in. The numbers here are made up
 * and stay blurred: nothing real is in the browser to unblur or find in dev tools.
 */
import type { Account, Forecast, ForecastDay, Preview, PreviewLine, TransactionPage } from './api'

const DAY_MS = 86_400_000
const LOW = 8_000 // stand-in pounds for the bottom of the chart (0 on the preview's scale)
const SPAN = 4_000 // and the distance to its top (1)
const STAND_IN_TOTAL = 10_000 // the accounts' made-up total, split by their real shares
const PAYEES = ['Rent', 'Salary', 'Phone', 'Gym', 'Streaming', 'Groceries', 'Coffee', 'Transport']

/** An ISO date `days` after `from`. */
const isoDay = (from: number, days: number) => new Date(from + days * DAY_MS).toISOString().slice(0, 10)

/** A position on the 0–1 scale as stand-in pounds, as the API's decimal string. */
const pounds = (v: number) => (LOW + v * SPAN).toFixed(2)

/** A stand-in forecast with the preview's real shape, starting today. */
function standInForecast(preview: Preview, shape: NonNullable<Preview['forecast']>): Forecast {
  const now = new Date()
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
  /** A forecast line as dated days. */
  const days = (line: PreviewLine): ForecastDay[] =>
    line.balance.map((v, i) => ({
      day: isoDay(today, i + 1),
      balance: pounds(v),
      low: line.low[i] === null ? null : pounds(line.low[i]!),
      high: line.high[i] === null ? null : pounds(line.high[i]!),
    }))
  const rules = days(shape.rules)
  const lowest = rules.reduce((low, d) => (Number(d.balance) < Number(low.balance) ? d : low), rules[0])

  return {
    currency: 'GBP',
    as_of: isoDay(today, 0),
    starting_balance: pounds(shape.start),
    history: shape.history.map((v, i) => ({ day: isoDay(today, i - shape.history.length), balance: pounds(v) })),
    days: rules,
    chronos: shape.chronos ? days(shape.chronos) : null,
    scheduled: preview.payments.map((p, i) => ({
      day: isoDay(today, p.x),
      payee: PAYEES[i % PAYEES.length],
      amount: (p.incoming ? 1 : -1) * (p.big ? 1_234.56 : 12.34) + '',
      category: null,
      account_id: p.account === null ? null : p.account + 1,
    })),
    lowest,
    goes_below_zero: false,
    synced_at: preview.synced_at,
  }
}

/** Stand-in accounts: each bank and type with its real share of a made-up total. Ids are the
 *  preview's positions + 1, which is what the stand-in payments and transactions point at. */
function standInAccounts(preview: Preview): Account[] {
  return preview.accounts.map((a, i) => {
    const balance = (a.share / 100) * STAND_IN_TOTAL
    return {
      id: i + 1,
      bank: a.bank,
      display_name: a.bank, // the real names stay private; the page shows the type instead
      kind: a.kind,
      account_type: a.account_type ?? '',
      currency: 'GBP',
      balance: { current: balance.toFixed(2) },
      past: {
        day: (balance * 0.99).toFixed(2),
        week: (balance * 0.97).toFixed(2),
        month: (balance * 0.94).toFixed(2),
        year: (balance * 0.8).toFixed(2),
      },
    }
  })
}

/** A made-up page of transactions, the same every time for the same page. The real count is
 *  kept so the page numbers match. */
function standInTransactions(preview: Preview, page: number, size: number): TransactionPage {
  const first = (page - 1) * size
  const count = Math.max(0, Math.min(size, preview.transaction_count - first))
  const accounts = preview.accounts.length || 1
  const now = Date.now()
  const items = Array.from({ length: count }, (_, k) => {
    const n = first + k
    const spend = n % 4 !== 0 // most rows are spending
    return {
      id: n + 1,
      account_id: (n % accounts) + 1,
      booked_at: new Date(now - Math.floor(n / 3) * DAY_MS).toISOString(),
      amount: ((spend ? -1 : 1) * (4 + ((n * 37) % 90) + 0.99)).toFixed(2),
      currency: 'GBP',
      description: PAYEES[n % PAYEES.length],
      merchant_name: null,
      is_pending: false,
    }
  })
  return { items, total: preview.transaction_count }
}

/** Everything the page needs, made up from the preview. `forecast` is null before the first sync. */
export function standIns(preview: Preview) {
  return {
    forecast: preview.forecast ? standInForecast(preview, preview.forecast) : null,
    accounts: standInAccounts(preview),
    loadTransactions: (page: number, size: number) =>
      Promise.resolve(standInTransactions(preview, page, size)),
  }
}
