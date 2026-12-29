/** What I do every day, and the next few dates. I can tick today's off here, or yesterday's if I forgot. */

import { useState } from 'react'
import { byDate, longDate, type Placed } from './wording'
import { Group, Label, Tag } from './ActionList'
import type { Often, Progress } from './api'
import type { Ticks } from './useGoals'

const OFTEN: [Often, string][] = [
  ['day', 'Daily'],
  ['week', 'Weekly'],
  ['2 weeks', 'Every 2 weeks'],
  ['month', 'Monthly'],
  ['quarter', 'Quarterly'],
]

type TodayPanelProps = {
  goal: string
  today: string
  actions: Placed[]
  /** Only for me. Before the year's second day there's nothing of yesterday's to tick. */
  yesterday?: Progress['yesterday']
  ticks?: Ticks
}

const TodayPanel = ({ goal, today, actions, yesterday, ticks }: TodayPanelProps) => {
  const [late, setLate] = useState(false) // showing yesterday
  // Chosen as the panel opens, so ticking one doesn't make it jump away. Visitors aren't told what's late.
  const [coming] = useState(() =>
    actions
      .filter(({ id, due }) => due && (ticks ? !ticks.isDone(id) : due >= today))
      .sort(byDate)
      .slice(0, 4),
  )
  const day = late && yesterday ? yesterday.day : today
  const listed = actions.filter(({ id, often }) => (late ? yesterday?.actions.includes(id) : often === 'day'))
  return (
    <>
      <header className="goals-head goals-head--today">
        {yesterday?.actions.length ? (
          <div className="goals-days" role="group" aria-label="Day to tick off">
            <button aria-pressed={late} onClick={() => setLate(true)}>Yesterday</button>
            <button aria-pressed={!late} onClick={() => setLate(false)}>Today</button>
          </div>
        ) : null}
        <h2>{!ticks ? goal : late ? 'Yesterday' : 'Today'}</h2>
        <p className="goals-big">{ticks ? longDate(day) : 'What I do every day'}</p>
      </header>
      <div className="goals-body">
        {OFTEN.map(([often, name]) => {
          const some = listed.filter((action) => action.often === often)
          return some.length ? (
            <Group key={often} head={<Tag tone={often}>{name}</Tag>} actions={some} after={({ area }) => <small>{area}</small>} ticks={ticks} day={day} />
          ) : null
        })}
        {late ? null : (
          <Group head={<Label>Coming up</Label>} actions={coming} ticks={ticks} empty="No dates left this year." />
        )}
      </div>
    </>
  )
}

export default TodayPanel
