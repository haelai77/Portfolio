/** One area: its aim, then its actions. */

import { KINDS, type Placed } from './wording'
import { Kinds, Label, Tag, TickBox } from './ActionList'
import type { Area } from './api'
import type { Ticks } from './useGoals'

const AreaPanel = ({ area, actions, ticks }: { area: Area; actions: Placed[]; ticks?: Ticks }) => {
  // The aim is either one of the actions, which then isn't listed again, or words of its own.
  const own = actions.find((action) => action.id === area.aim)
  const { text, when } = own ?? (area.aim as { text: string; when: string })
  const tags = (
    <>
      <Label>{KINDS.find(({ type }) => type === (own?.type ?? 'goal'))!.one}</Label>
      <Tag tone="dated">{when}</Tag>
    </>
  )
  return (
    <>
      <header className="goals-head">
        <span className="goals-sign" lang="zh" aria-hidden="true">{area.sign}</span>
        <h2>{area.name}</h2>
        <p className="goals-big">{text}</p>
        {own && ticks ? (
          <label className="goals-foot">
            <TickBox action={own.id} ticks={ticks} name={[text, when].filter(Boolean).join(', ')} />
            {tags}
          </label>
        ) : (
          <div className="goals-foot">{tags}</div>
        )}
      </header>
      <div className="goals-body">
        <Kinds actions={actions.filter((action) => action !== own)} ticks={ticks} />
      </div>
    </>
  )
}

export default AreaPanel
