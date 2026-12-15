import type { AccountStyle } from '@utils/pennypinch/accounts'
import { groupSmall, signedMoney, type PaymentMarker } from '@components/ForecastChart/payments'
import AccountTag from './AccountTag'

type Props = { markers: PaymentMarker[]; accounts: AccountStyle[] }

/** "Wed 9 Dec". */
const shortDate = (day: string) =>
  new Date(day).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })

/** The recurring payments the forecast expects, with the account each uses: big ones one per
 *  row, smaller ones grouped by payee (dated by the next one, with a count if it repeats). */
const PaymentList = ({ markers, accounts }: Props) => {
  const byId = new Map(accounts.map((a) => [a.id, a]))
  const big = markers.filter((m) => m.big)
  const small = groupSmall(markers)
  const smallNet = small.reduce((sum, g) => sum + g.total, 0)
  const smallCount = markers.length - big.length

  return (
    <section className="payments" aria-label="Recurring payments in the forecast">
      <h3 className="payments__title">Recurring payments</h3>
      <ul className="payments__rows">
        {big.map((m, i) => (
          <li key={i} className="payments__row">
            <span className="payments__date private">{shortDate(m.day)}</span>
            <span className="payments__payee private">{m.payee}</span>
            <AccountTag account={m.accountId === null ? undefined : byId.get(m.accountId)} />
            <span className="payments__amount private">{signedMoney(m.amount)}</span>
          </li>
        ))}
      </ul>
      {small.length ? (
        <details className="payments__small">
          <summary>
            {smallCount} smaller payments, <span className="private">{signedMoney(smallNet)}</span> in total
          </summary>
          <ul className="payments__rows">
            {small.map((g) => (
              <li key={g.payee} className="payments__row">
                <span className="payments__date private">
                  {shortDate(g.day)}
                  {g.count > 1 ? ` · ${g.count}×` : ''}
                </span>
                <span className="payments__payee private">{g.payee}</span>
                <AccountTag account={g.accountId === null ? undefined : byId.get(g.accountId)} />
                <span className="payments__amount private">{signedMoney(g.total)}</span>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </section>
  )
}

export default PaymentList
