import { useEffect, useRef, useState } from 'react'
import type { Transaction, TransactionPage } from '@utils/pennypinch/api'
import type { AccountStyle } from '@utils/pennypinch/accounts'
import { money } from '@utils/pennypinch/money'
import AccountTag from './AccountTag'

/** "Tue 8 Dec" for a booking time. */
const dayText = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })

type Trade = { verb: 'Bought' | 'Sold'; quantity: number; ticker: string; fund: string }

/** A share trade inside Trading 212, read from "Buy 239.19 × FWRG (Invesco FTSE All-World)".
 *  Cash is swapped for shares or back, so the account's value doesn't change. */
function parseTrade(description: string): Trade | null {
  const m = /^(Buy|Sell) (\S+) × (\S+) \((.*)\)$/.exec(description)
  return m ? { verb: m[1] === 'Buy' ? 'Bought' : 'Sold', quantity: Number(m[2]), ticker: m[3], fund: m[4] } : null
}

/** "−£18.80" / "+£3,113.58", or "⇄ £1,666.00" for a trade, which neither adds nor takes away. */
function amountText(amount: string, currency: string, trade: boolean): string {
  const v = Number(amount)
  const text = money(Math.abs(v), currency)
  return trade ? `⇄ ${text}` : `${v < 0 ? '−' : '+'}${text}`
}

/** The amount's colour class: green for money in, red for money out, grey for a trade. */
const amountClass = (amount: string, trade: boolean) =>
  trade ? 'transactions__trade' : Number(amount) > 0 ? 'transactions__in' : 'transactions__out'

/** "Bought 239.2 FWRG" with the fund name after it in grey. */
const TradeText = ({ trade }: { trade: Trade }) => (
  <>
    {trade.verb} {trade.quantity.toLocaleString('en-GB', { maximumFractionDigits: 2 })} {trade.ticker}
    <span className="transactions__fund">{trade.fund}</span>
  </>
)

/** "fusion house" → "Fusion House"; bank descriptions arrive in any case. */
const titleCase = (text: string) => text.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())

const ROW_HEIGHT = 42 // px, one table row
const AROUND_ROWS = 260 // px: the title, table header, page numbers and card padding

/** As many rows as fit on the screen with the title and page numbers, between 8 and 50. */
const rowsThatFit = () =>
  Math.min(50, Math.max(8, Math.floor((window.innerHeight - AROUND_ROWS) / ROW_HEIGHT)))

/** The page numbers to show: the first, the last, and the chosen page with its neighbours,
 *  with null where pages are skipped. Page 5 of 198 → 1 … 4 5 6 … 198. */
function pageNumbers(page: number, count: number): (number | null)[] {
  const wanted = [...new Set([1, page - 1, page, page + 1, count])]
    .filter((n) => n >= 1 && n <= count)
    .sort((a, b) => a - b)
  return wanted.flatMap((n, i) => (i > 0 && n - wanted[i - 1] > 1 ? [null, n] : [n]))
}

/** Every transaction across all accounts, newest first, with the account each came from.
 *  Collapsible, and paged: a page fills the screen; arrows and page numbers, plus a box to jump
 *  to any page. `focus` turns to one transaction (by its place in the list) and highlights it. */
type Props = {
  accounts: AccountStyle[]
  load: (page: number, size: number) => Promise<TransactionPage>
  focus: { id: number; position: number } | null
}

const TransactionList = ({ accounts, load, focus }: Props) => {
  const [page, setPage] = useState(1)
  const [pageSize] = useState(rowsThatFit) // fixed once, so pages don't reshuffle on resize
  const [items, setItems] = useState<Transaction[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [open, setOpen] = useState(true)
  const byId = new Map(accounts.map((a) => [a.id, a]))
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const focused = useRef<HTMLTableRowElement>(null)

  useEffect(() => {
    if (!focus) return
    setOpen(true)
    setPage(Math.floor(focus.position / pageSize) + 1)
  }, [focus, pageSize])
  useEffect(() => {
    focused.current?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [focus, items])

  // Load whichever page is chosen; ignore an older request that answers after a newer one.
  useEffect(() => {
    let current = true
    setLoading(true)
    load(page, pageSize)
      .then(
        (result) => {
          if (!current) return
          setItems(result.items)
          setTotal(result.total)
          setError(null)
        },
        (e: Error) => current && setError(e.message),
      )
      .finally(() => current && setLoading(false))
    return () => {
      current = false
    }
  }, [load, page, pageSize])

  return (
    <section className="transactions" aria-label="Transaction history">
      <button
        type="button"
        className="transactions__title"
        aria-expanded={open}
        aria-controls="transactions-body"
        onClick={() => setOpen(!open)}
      >
        Transactions
        {total ? <span className="transactions__count">{total.toLocaleString('en-GB')}</span> : null}
      </button>
      {/* Eases open and shut: the grid row animates between 0fr and 1fr. */}
      <div id="transactions-body" className="transactions__body" inert={!open}>
        <div className="transactions__inner">
          {error ? <p className="prose">Couldn't load transactions ({error}).</p> : null}
          <div className="transactions__scroll">
            <table className="transactions__table" aria-busy={loading}>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Account</th>
                  <th className="transactions__num">Amount</th>
                </tr>
              </thead>
              <tbody>
                {items.map((t) => {
                  const trade = parseTrade(t.description)
                  return (
                    <tr
                      key={t.id}
                      ref={t.id === focus?.id ? focused : undefined}
                      className={t.id === focus?.id ? 'transactions__focused' : undefined}
                    >
                      <td className="transactions__date">
                        <span className="private">{dayText(t.booked_at)}</span>
                      </td>
                      <td>
                        <span className="private">
                          {trade ? <TradeText trade={trade} /> : titleCase(t.merchant_name ?? t.description)}
                        </span>
                        {t.is_pending ? <span className="transactions__badge">Pending</span> : null}
                      </td>
                      <td>
                        <AccountTag account={byId.get(t.account_id)} />
                      </td>
                      <td className={`transactions__num ${amountClass(t.amount, trade !== null)}`}>
                        <span className="private">{amountText(t.amount, t.currency, trade !== null)}</span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          {pageCount > 1 ? (
            <nav className="transactions__pager" aria-label="Transaction pages">
              <span className="transactions__steps">
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => setPage(page - 1)}
                disabled={page === 1}
                aria-label="Newer page"
              >
                ‹
              </button>
              <span className="transactions__numbers">
                {pageNumbers(page, pageCount).map((n, i) =>
                  n === null ? (
                    <span key={`gap${i}`} className="transactions__gap">
                      …
                    </span>
                  ) : (
                    <button
                      key={n}
                      type="button"
                      className="transactions__number"
                      aria-current={n === page ? 'page' : undefined}
                      onClick={() => setPage(n)}
                    >
                      {n}
                    </button>
                  ),
                )}
              </span>
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => setPage(page + 1)}
                disabled={page === pageCount}
                aria-label="Older page"
              >
                ›
              </button>
              </span>
              <form
                className="transactions__jump"
                onSubmit={(e) => {
                  e.preventDefault()
                  const n = Number(new FormData(e.currentTarget).get('page'))
                  if (n >= 1 && n <= pageCount) setPage(n)
                }}
              >
                <label htmlFor="transactions-jump">Go to</label>
                <input id="transactions-jump" aria-label="Go to page" name="page" type="number" min={1} max={pageCount} placeholder={`1–${pageCount}`} />
              </form>
            </nav>
          ) : null}
        </div>
      </div>
    </section>
  )
}

export default TransactionList
