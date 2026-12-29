/** The small parts every panel is made of: tags, and lists of actions with their tick boxes. */

import type { ReactNode } from 'react'
import { byTiming, KINDS, toneOf, type Placed, type Tone } from './wording'
import type { Ticks } from './useGoals'

/** A timing, coloured by how often it comes round. */
export const Tag = ({ tone, children }: { tone: Tone; children: string }) =>
  children && <span className={`goals-tag ${children.length > 12 ? 'goals-tag--long' : ''}`} data-tone={tone}>{children}</span>

/** An outlined label, such as "Habits". */
export const Label = ({ children }: { children: string }) => <span className="goals-tag goals-tag--label">{children}</span>

export const TickBox = ({ action, ticks, day, name }: { action: string; ticks: Ticks; day?: string; name?: string }) => (
  <input
    type="checkbox"
    className="goals-tick"
    aria-label={name}
    checked={ticks.isDone(action, day)}
    onChange={(e) => ticks.tick(action, e.target.checked, day)}
  />
)

const timing = (action: Placed) => <Tag tone={toneOf(action)}>{action.when}</Tag>

type GroupProps = {
  head: ReactNode
  actions: Placed[]
  /** What goes after an action's words: its timing, unless this says otherwise. */
  after?: (action: Placed) => ReactNode
  /** Leave out for a list with no boxes. */
  ticks?: Ticks
  day?: string
  /** What to say when there are no actions. */
  empty?: string
}

/** A heading and its actions. */
export const Group = ({ head, actions, after = timing, ticks, day, empty }: GroupProps) => (
  <div className="goals-group">
    <h3>{head}</h3>
    {actions.length ? (
      <ul>
        {actions.map((action) => {
          const words = <><span className="goals-text">{action.text}</span>{after(action)}</>
          return (
            <li key={action.id}>
              {ticks ? (
                <label className="goals-row"><TickBox action={action.id} ticks={ticks} day={day} />{words}</label>
              ) : (
                <div className="goals-row">{words}</div>
              )}
            </li>
          )
        })}
      </ul>
    ) : (
      <p className="goals-say">{empty}</p>
    )}
  </div>
)

/** An area's actions as habits, to dos and goals. */
export const Kinds = ({ actions, ticks }: { actions: Placed[]; ticks?: Ticks }) =>
  KINDS.map(({ type, many }) => {
    const some = actions.filter((action) => action.type === type).sort(byTiming)
    return some.length ? <Group key={type} head={<Label>{many}</Label>} actions={some} ticks={ticks} /> : null
  })
