/** How each account is named and coloured, the same everywhere on the PennyPinch page. */
import type { Account } from './api'

/** Account colours in a fixed order, validated together on the dark card (dataviz
 *  validate_palette.js: lightness, chroma, colour-blind and normal-vision separation, contrast).
 *  Kept clear of the forecast's amber and violet so the charts don't look linked. */
const ACCOUNT_COLORS = ['#00a888', '#338ced', '#e24d8b', '#0aac23']
const OTHER_COLOR = '#9a9aa4'
const TYPE_NAMES: Record<string, string> = {
  TRANSACTION: 'Current account',
  SAVINGS: 'Savings',
  INVEST: 'Investments',
}

export type AccountStyle = { id: number; bank: string; name: string; color: string; balance: number }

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
    }))
}
