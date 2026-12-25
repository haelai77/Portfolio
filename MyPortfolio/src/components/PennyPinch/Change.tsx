import { money } from '@utils/pennypinch/money'

type Props = {
  now: number
  before: number | null
  currency: string
  period: string
  shows?: 'percent' | 'amount' // give this to hold both figures in one spot and switch between them
}

/** One figure for a change: an arrow and the text, green up or red down. No arrow or colour when it rounds to nothing. */
const Figure = ({ moved, text, away = false }: { moved: number; text: string; away?: boolean }) => {
  const still = !/[1-9]/.test(text)
  const direction = still ? '' : moved > 0 ? 'change--up' : 'change--down'
  return (
    <span className={`change__figure ${direction} ${away ? 'change__figure--away' : ''}`}>
      {still ? null : <span aria-hidden="true">{moved > 0 ? '▲' : '▼'} </span>}
      <span className="sr-only">{still ? 'No change, ' : moved > 0 ? 'Up ' : 'Down '}</span>
      {text}
    </span>
  )
}

/** How far a balance has moved since `before`, as a percentage with the amount on hover, or as whichever `shows` asks for.
 *  A dash when there's nothing to compare with. */
const Change = ({ now, before, currency, period, shows }: Props) => {
  if (before === null || before <= 0) return <span className="change" title={`No balance to compare with from a ${period} ago`}>–</span>
  const moved = now - before
  const percent = Math.abs((moved / before) * 100)
  const amount = money(Math.abs(moved), currency)

  return (
    <span className={`change private ${shows ? 'change--switches' : ''}`} title={`${moved < 0 ? '−' : '+'}${amount} in the last ${period}`}>
      <Figure moved={moved} text={`${percent.toFixed(percent < 100 ? 1 : 0)}%`} away={shows === 'amount'} />
      {shows ? <Figure moved={moved} text={amount} away={shows === 'percent'} /> : null}
    </span>
  )
}

export default Change
