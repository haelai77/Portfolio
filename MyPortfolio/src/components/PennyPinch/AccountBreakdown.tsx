import { useEffect, useState } from 'react'
import { Cell, Pie, PieChart } from 'recharts'
import { totalBalance, type AccountStyle } from '@utils/pennypinch/accounts'
import type { Period } from '@utils/pennypinch/api'
import { money as formatMoney } from '@utils/pennypinch/money'
import Change from './Change'

type Props = {
  accounts: AccountStyle[]
  currency: string
  period: Period // how far back the changes look
  onPeriod: (period: Period) => void
}

const SIZE = 200
const SWITCH_MS = 4000 // how long the changes stay as a percentage, then as an amount
const PERIODS: Period[] = ['day', 'week', 'month', 'year']

/** Where the money sits: a ring split by account, with the total in the middle, beside a list of
 *  each account's balance, share and change over the chosen period. The changes switch together between a percentage
 *  and an amount. Hovering a slice or a row puts that account in the middle, and holds the changes as they are. */
const AccountBreakdown = ({ accounts, currency, period, onPeriod }: Props) => {
  const [active, setActive] = useState<number | null>(null) // index into accounts
  const [shows, setShows] = useState<'percent' | 'amount'>('percent')
  const { now: total, before: pastTotal } = totalBalance(accounts, period)
  const money = (v: number) => formatMoney(v, currency)
  const share = (v: number) =>
    total ? `${((Math.max(v, 0) / total) * 100).toFixed(v / total < 0.1 ? 1 : 0)}%` : '–'
  const shown = active === null ? null : accounts[active]
  const slices = accounts.map((a) => ({ name: a.name, value: Math.max(a.balance, 0) }))

  useEffect(() => {
    if (active !== null) return
    const timer = setInterval(() => setShows((s) => (s === 'percent' ? 'amount' : 'percent')), SWITCH_MS)
    return () => clearInterval(timer)
  }, [active])

  return (
    <section className="breakdown" aria-label="Balance by account">
      <div className="breakdown__head">
        <h3 className="breakdown__title">Where it sits</h3>
        <div className="periods" role="group" aria-label="Show the change over">
          {PERIODS.map((p) => (
            <button key={p} type="button" className="periods__button" aria-pressed={p === period} onClick={() => onPeriod(p)}>
              {p[0].toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>
      </div>
      <div className="breakdown__body">
        <div className="breakdown__ring">
          <PieChart width={SIZE} height={SIZE} accessibilityLayer={false}>
            <Pie
              data={slices}
              dataKey="value"
              innerRadius="70%"
              outerRadius="100%"
              paddingAngle={2}
              minAngle={4} // first direct's 0.8% would otherwise be a hairline
              cornerRadius={4}
              stroke="none"
              startAngle={90}
              endAngle={-270}
              isAnimationActive={false}
              onMouseEnter={(_, index) => setActive(index)}
              onMouseLeave={() => setActive(null)}
            >
              {accounts.map((a, i) => (
                <Cell key={a.id} fill={a.color} fillOpacity={active === null || active === i ? 1 : 0.3} />
              ))}
            </Pie>
          </PieChart>
          <div className="breakdown__centre" aria-live="polite">
            <span className="breakdown__centre-label">{shown ? shown.name : 'Total'}</span>
            <span className="breakdown__centre-value private">{money(shown ? shown.balance : total)}</span>
            <Change
              now={shown ? shown.balance : total}
              before={shown ? shown.past[period] : pastTotal}
              currency={currency}
              period={period}
              shows={shows}
            />
          </div>
        </div>
        <ul className="breakdown__rows">
          {accounts.map((a, i) => (
            <li
              key={a.id}
              className={`breakdown__row ${active === i ? 'breakdown__row--active' : ''}`}
              tabIndex={0}
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
            >
              <i className="account-tag__dot" style={{ background: a.color }} />
              <span className="breakdown__name">
                {a.name} <span className="breakdown__bank">{a.bank}</span>
              </span>
              <span className="breakdown__share private">{share(a.balance)}</span>
              <Change now={a.balance} before={a.past[period]} currency={currency} period={period} shows={shows} />
              <span className="breakdown__amount private">{money(a.balance)}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="breakdown__note">
        Changes count money moved in and out, not just gains. Trading 212 is at market value, here and in the forecast, which holds today's prices steady.
      </p>
    </section>
  )
}

export default AccountBreakdown
