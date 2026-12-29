/** The square: the year in the middle and the eight areas around it. */

import { Fragment } from 'react'
import type { Area } from './api'

type GoalSquareProps = {
  goal: string
  areas: Area[]
  mine: boolean
  /** The area that's open, or 'today' for the middle. */
  open: number | 'today' | undefined
  onOpen: (tile: number | 'today') => void
}

const GoalSquare = ({ goal, areas, mine, open, onOpen }: GoalSquareProps) => (
  <div className="goals-square">
    {areas.map(({ name, sign, ...area }, i) => {
      const drawnSign = <span className="goals-sign" lang="zh" aria-hidden="true">{sign}</span>
      return (
        <Fragment key={i}>
          {i === 4 ? (
            <button className="goals-tile goals-tile--middle" aria-pressed={open === 'today'} onClick={() => onOpen('today')}>
              <b>{goal}</b>
              <small>{mine ? 'Today’s list' : 'Every day'}</small>
            </button>
          ) : null}
          {area.private ? (
            <div className="goals-tile goals-tile--private">{drawnSign}<span>{name}<small>Private</small></span></div>
          ) : (
            <button className="goals-tile" aria-pressed={open === i} onClick={() => onOpen(i)}>{drawnSign}<span>{name}</span></button>
          )}
        </Fragment>
      )
    })}
  </div>
)

export default GoalSquare
