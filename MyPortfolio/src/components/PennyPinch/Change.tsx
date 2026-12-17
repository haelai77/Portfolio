import { money } from '@utils/pennypinch/money'

type Props = { now: number; before: number | null; currency: string; period: string }

/** How far a balance has moved since `before`: an arrow and a percentage, green up or red down, with the amount on hover.
 *  A dash when there's nothing to compare with. */
const Change = ({ now, before, currency, period }: Props) => {
  if (before === null || before <= 0) return <span className="change" title={`No balance to compare with from a ${period} ago`}>–</span>
  const moved = now - before
  const percent = Math.abs((moved / before) * 100)
  const text = percent.toFixed(percent < 100 ? 1 : 0)
  const still = Number(text) === 0
  const direction = still ? '' : moved > 0 ? 'change--up' : 'change--down'
  const amount = `${moved < 0 ? '−' : '+'}${money(Math.abs(moved), currency)}`

  return (
    <span className={`change private ${direction}`} title={`${amount} in the last ${period}`}>
      {still ? null : <span aria-hidden="true">{moved > 0 ? '▲' : '▼'} </span>}
      <span className="sr-only">{still ? 'No change, ' : moved > 0 ? 'Up ' : 'Down '}</span>
      {text}%
    </span>
  )
}

export default Change
