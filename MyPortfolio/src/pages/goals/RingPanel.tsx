/** What's behind a ring: how it went before, then what's left. Consistency shows which habits are slipping instead. */

import { useState } from 'react'
import { Group, Label, Tag } from './ActionList'
import type { Habit, Progress, Ring } from './api'
import type { Ticks } from './useGoals'
import { percent, ringTone, standing, toneOf, type Placed } from './wording'

const Past = ({ ring: { per, history = [] }, started }: { ring: Ring; started: boolean }) => {
  const one = per?.slice(0, -1)
  const shares = history.map(({ done, total }) => (total ? done / total : 0))
  return (
    <div className="goals-past">
      <div className="goals-past__top">
        <h3>{history.length > 1 ? `Last ${history.length} ${per}` : history.length ? `Last ${one}` : `Past ${per}`}</h3>
        {history.length ? <span><small>Average</small> <b>{percent(shares.reduce((a, b) => a + b) / shares.length)}</b></span> : null}
      </div>
      {history.length ? (
        <ul className="goals-bars">
          {history.map(({ label, done, total }, i) => (
            <li key={label} title={`${label}: ${done} of ${total} done`}>
              <span>{percent(shares[i])}</span>
              <i style={{ height: Math.max(2, 60 * shares[i]) }} />
              <small>{label}</small>
            </li>
          ))}
        </ul>
      ) : (
        <p>{started ? `The first full ${one} will show up here.` : 'Counting starts on 1 January.'}</p>
      )}
    </div>
  )
}

const Steadiness = ({ habits, actions }: { habits: Habit[]; actions: Placed[] }) => {
  if (!habits.length) return <p className="goals-say">This starts as soon as I tick a habit.</p>
  const found = habits.flatMap((habit) => actions.filter(({ id }) => id === habit.id).map((action) => ({ ...action, habit })))
  const isDaily = ({ often }: Placed) => often === 'day'
  const daysMissed = (one: (typeof found)[number]) => one.habit.missed * (isDaily(one) ? 1 : 7)
  const share = (one: (typeof found)[number]) => one.habit.done / one.habit.out_of
  const slipping = found.filter(({ habit }) => habit.missed > 1).sort((a, b) => daysMissed(b) - daysMissed(a))
  const steady = found.filter((one) => one.habit.missed < 2 && share(one) >= 0.7).sort((a, b) => share(b) - share(a)).slice(0, 3)
  const how = (words: (habit: Habit, action: Placed) => string) => (action: Placed) => (
    <Tag tone={toneOf(action)}>{words(habits.find(({ id }) => id === action.id)!, action)}</Tag>
  )
  return (
    <>
      <p className="goals-say">
        How often I did each habit over the last 4 weeks, averaged. Today and this week only count once they’re ticked.
      </p>
      <Group
        head={<Label>Slipping</Label>}
        actions={slipping}
        after={how(({ missed }, action) => `Missed ${missed} ${isDaily(action) ? 'days' : 'weeks'}`)}
        empty="Nothing is slipping. Missing once is fine, but twice in a row shows up here."
      />
      {steady.length ? (
        <Group head={<Label>Steady</Label>} actions={steady} after={how(({ done, out_of }) => `${done} of ${out_of}`)} />
      ) : null}
    </>
  )
}

type RingPanelProps = { ring: Ring; at: number; progress: Progress; actions: Placed[]; ticks: Ticks }

const RingPanel = ({ ring, at, progress, actions, ticks }: RingPanelProps) => {
  const counted = actions.filter(({ id }) => ring.actions?.includes(id))
  // Sorted as the panel opens, so ticking one doesn't make it jump away.
  const [before] = useState(() => new Set(counted.filter(({ id }) => ticks.isDone(id)).map(({ id }) => id)))
  const lists = [
    { name: 'Still to do', some: counted.filter(({ id }) => !before.has(id)) },
    { name: 'Done', some: counted.filter(({ id }) => before.has(id)) },
  ]
  return (
    <>
      <header className="goals-head goals-head--ring" data-tone={ringTone(ring, at)}>
        <h2>{ring.name}</h2>
        <p className="goals-big">{standing(ring)}</p>
        {ring.note || ring.expected ? (
          <div className="goals-foot">
            {ring.note ? <span className="goals-tag">{ring.note}</span> : null}
            {ring.expected ? <span>The notch on the ring is where I should be by now</span> : null}
          </div>
        ) : null}
      </header>
      <div className="goals-body" data-tone={ringTone(ring, at)}>
        {ring.total === null ? <Steadiness habits={progress.habits} actions={actions} /> : null}
        {ring.per ? <Past ring={ring} started={progress.started} /> : null}
        {lists.map(({ name, some }) =>
          some.length ? (
            <Group key={name} head={<Label>{name}</Label>} actions={some} after={({ area }) => <small>{area}</small>} ticks={ticks} />
          ) : null,
        )}
      </div>
    </>
  )
}

export default RingPanel
