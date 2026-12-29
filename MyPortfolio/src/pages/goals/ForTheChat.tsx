/** Every action in words, and how it's going, as the page only shows one area at a time. Hidden from everyone but the chat
 *  (utils/readPage.ts), which skips the panel. */

import type { Goals, Progress } from './api'
import type { Ticks } from './useGoals'
import { KINDS, longDate, percent } from './wording'

/** What only the panel shows of my progress. */
const Going = ({ progress: { today, yesterday, rings, habits }, nameOf }: { progress: Progress; nameOf: (id: string) => string }) => (
  <>
    <h2>How it’s going</h2>
    <p>Today is {longDate(today)}.</p>
    {yesterday.actions.length ? <p>Ticked for yesterday: {yesterday.done.map(nameOf).join('; ') || 'nothing'}</p> : null}
    {rings.map(({ name, per, history }) =>
      history?.length ? (
        <p key={name}>
          {name}, past {per}: {history.map(({ label, done, total }) => `${label} ${percent(total ? done / total : 0)}`).join(', ')}
        </p>
      ) : null,
    )}
    {habits.length ? <h3>Each habit over the last 4 weeks (missing two or more in a row is slipping)</h3> : null}
    <ul>
      {habits.map(({ id, done, out_of, missed }) => (
        <li key={id}>{nameOf(id)}: {done} of {out_of}, missed {missed} in a row</li>
      ))}
    </ul>
  </>
)

const ForTheChat = ({ goals: { areas, progress }, ticks }: { goals: Goals; ticks?: Ticks }) => {
  const nameOf = (id: string) => areas.flatMap(({ actions }) => actions).find((action) => action.id === id)?.text ?? id
  return (
    <div hidden data-read-only>
      <h2>All the areas and their actions</h2>
      {areas.map(({ name, private: shut, aim, actions }, i) => (
        <section key={i}>
          <h3>{name}</h3>
          <p>{shut ? 'Private' : `Main goal: ${typeof aim === 'string' ? nameOf(aim) : [aim?.text, aim?.when].filter(Boolean).join(', ')}`}</p>
          <ul>
            {actions.map(({ id, text, type, when }) => (
              <li key={id}>
                {ticks ? <input type="checkbox" checked={ticks.isDone(id)} readOnly /> : null}
                {text} ({[KINDS.find((kind) => kind.type === type)!.one, when].filter(Boolean).join(', ')})
              </li>
            ))}
          </ul>
        </section>
      ))}
      {progress ? <Going progress={progress} nameOf={nameOf} /> : null}
    </div>
  )
}

export default ForTheChat
