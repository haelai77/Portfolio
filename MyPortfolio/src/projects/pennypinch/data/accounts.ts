/** How each account is named and coloured, the same everywhere on the PennyPinch page. */
import type { Account, Period } from './api'

/** Account colours in a fixed order, validated together on light and dark paper (dataviz
 *  validate_palette.js: lightness, chroma, colour-blind and normal-vision separation, contrast).
 *  Kept clear of the forecast's amber and violet so the charts don't look linked. */
const ACCOUNT_COLORS = ['var(--account-1)', 'var(--account-2)', 'var(--account-3)', 'var(--account-4)']
const OTHER_COLOR = 'var(--text-faint)'
const TYPE_NAMES: Record<string, string> = {
  TRANSACTION: 'Current account',
  SAVINGS: 'Savings',
  INVEST: 'Investments',
}

export type AccountStyle = {
  id: number
  bank: string
  name: string
  color: string
  balance: number
  past: Record<Period, number | null>
}

/** An amount from the API as a number, keeping "not known" as null. */
const known = (amount?: string | null) => (amount == null ? null : Number(amount))

/** The account's own name, unless that is just the bank or the holder's name ("LAI L"). */
function accountName(a: Account): string {
  const name = a.display_name.trim()
  const plain = name === a.bank || name === name.toUpperCase()
  return plain ? (TYPE_NAMES[a.account_type] ?? 'Account') : name
}

/** Accounts in a fixed order (bank accounts, then investments, by bank), each with its colour.
 *  The order never depends on balances, so an account keeps its colour as money moves. */
export function accountStyles(accounts: Account[]): AccountStyle[] {
  return [...accounts]
    .sort((a, b) => (a.kind === b.kind ? a.bank.localeCompare(b.bank) || a.id - b.id : a.kind === 'account' ? -1 : 1))
    .map((a, i) => ({
      id: a.id,
      bank: a.bank,
      name: accountName(a),
      color: ACCOUNT_COLORS[i] ?? OTHER_COLOR,
      balance: Number(a.balance?.current ?? 0),
      past: {
        day: known(a.past?.day),
        week: known(a.past?.week),
        month: known(a.past?.month),
        year: known(a.past?.year),
      },
    }))
}

const BEHIND_MS = 86_400_000 // background syncs run every six hours, so a day means several failed

/** Banks whose last sync is over a day older than the newest one, with the time of that sync.
 *  Compared with each other, not with now: if every bank is old, no single one is to blame. */
export function banksBehind(accounts: Account[]): { bank: string; since: string }[] {
  const synced = new Map(accounts.flatMap((a) => (a.last_synced_at ? [[a.bank, a.last_synced_at] as const] : [])))
  const newest = Math.max(...[...synced.values()].map((at) => Date.parse(at)))
  return [...synced].filter(([, at]) => newest - Date.parse(at) > BEHIND_MS).map(([bank, since]) => ({ bank, since }))
}

/** All accounts together, now and a period ago (overdrawn ones count as nothing). `before` is known only when every
 *  account's is: a missing one would look like money gained. */
export function totalBalance(accounts: AccountStyle[], period: Period): { now: number; before: number | null } {
  const sum = (values: number[]) => values.reduce((total, v) => total + Math.max(v, 0), 0)
  const past = accounts.map((a) => a.past[period]).filter((v) => v !== null)
  return { now: sum(accounts.map((a) => a.balance)), before: past.length === accounts.length ? sum(past) : null }
}
