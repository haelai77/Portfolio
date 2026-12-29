/** My goals for the year: a square of eight areas, how I'm doing as rings, and a panel for whichever is open. */

import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { PageHeader } from '@components/index'
import Loader from '@components/Loader/Loader'
import type { SiteProps } from '@utils/pages'
import { canMove, move } from '@utils/viewChange'
import { Kinds } from './ActionList'
import AreaPanel from './AreaPanel'
import type { Goals as GoalsData } from './api'
import ForTheChat from './ForTheChat'
import GoalSquare from './GoalSquare'
import PlanPanel from './PlanPanel'
import RingPanel from './RingPanel'
import Rings from './Rings'
import TodayPanel from './TodayPanel'
import { useGoals, type Ticks } from './useGoals'
import './Goals.css'

const phone = window.matchMedia('(max-width: 600px)')
const oneColumn = window.matchMedia('(max-width: 1080px)')
const still = window.matchMedia('(prefers-reduced-motion: reduce)')

/** What's in the panel. `at` is which area or ring. */
type Panel = { kind: 'today' | 'area' | 'ring' | 'plan'; at: number }
/** A phone has one thing on screen at a time: the panel, the square or the rings. */
type View = Panel['kind'] | 'areas' | 'rings'

const Board = ({ goals, ticks }: { goals: GoalsData; ticks?: Ticks }) => {
  const { year, goal, areas, progress } = goals
  const { today, rings } = progress ?? goals
  const mine = !!progress
  const actions = areas.flatMap((area) => area.actions.map((action) => ({ ...action, area: area.name })))

  // It opens on today's list for me, and on the first area for a visitor.
  const [panel, setPanel] = useState<Panel>(
    mine ? { kind: 'today', at: 0 } : { kind: 'area', at: areas.findIndex((area) => !area.private) },
  )
  const [view, setView] = useState<View>(mine ? 'today' : 'areas')
  const [whole, setWhole] = useState(false) // every area at once
  const page = useRef<HTMLElement>(null)
  const find = (selector: string) => page.current?.querySelector<HTMLElement>(selector)

  /** Open something in the panel. Where that's off the screen, or takes its place, go to it. */
  const open = (kind: Panel['kind'], at = 0) => {
    flushSync(() => {
      setPanel({ kind, at })
      setView(kind)
    })
    if (phone.matches) {
      find('.goals-tabs')?.scrollIntoView({ block: 'nearest' })
      find(kind === 'today' ? '.goals-tabs [aria-pressed=true]' : '.goals-back')?.focus({ preventScroll: true })
    } else if (oneColumn.matches) {
      find('.goals-panel')?.scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth' })
      find('.goals-panel')?.focus({ preventScroll: true })
    }
  }

  const backTo = panel.kind === 'ring' ? 'rings' : 'areas'
  const goBack = () => {
    flushSync(() => setView(backTo))
    find(panel.kind === 'plan' ? '.goals-more button:last-child' : `.goals-${backTo === 'rings' ? 'rings' : 'square'} [aria-pressed=true]`)?.focus()
  }

  const showWhole = (all: boolean) => {
    const change = () => {
      flushSync(() => setWhole(all))
      page.current?.scrollIntoView()
      if (phone.matches) find(all ? '.goals-links button' : '.goals-tabs [aria-pressed=true]')?.focus({ preventScroll: true })
    }
    if (canMove()) move('fade', change)
    else change()
  }

  const openPlan = () => {
    flushSync(() => setWhole(false))
    open('plan')
  }

  const viewLink = (
    <button className="goals-link" onClick={() => showWhole(!whole)}>
      {whole ? 'Show one area at a time' : `Show all ${actions.length} actions`}
    </button>
  )
  const planLink = mine ? <button className="goals-link" onClick={openPlan}>Plan my week</button> : null
  const inArea = (at: number) => actions.filter(({ area }) => area === areas[at].name)

  // The areas' signs, in the hand of the name in the side bar, which index.html only fetches three characters of. Those three are
  // here too, as this may be used in place of that.
  const signs = encodeURIComponent(['黎佩德', ...areas.map((area) => area.sign)].join(''))

  return (
    <main className={`page goals ${whole ? 'goals--whole' : ''}`} ref={page}>
      <link rel="stylesheet" href={`https://fonts.googleapis.com/css2?family=Zhi+Mang+Xing&text=${signs}&display=block`} />
      <PageHeader
        eyebrow="What I’m working on"
        title={`Goals for ${year}`}
        subtitle="Pick an area to see its main goal and how I’m getting there."
      />
      <div className="goals-links">{viewLink}{planLink}</div>

      {whole ? (
        <div className="goals-all" data-read-skip>
          {areas.map((area, i) =>
            area.private ? null : (
              <section key={i}>
                <h2>{area.name}</h2>
                <Kinds actions={inArea(i)} ticks={ticks} />
              </section>
            ),
          )}
        </div>
      ) : (
        <div className="goals-board" data-view={view}>
          <div className="goals-tabs" role="group" aria-label="View">
            <button aria-pressed={view === 'today'} onClick={() => open('today')}>{mine ? 'Today' : 'Every day'}</button>
            <button aria-pressed={view === 'areas' || view === 'area' || view === 'plan'} onClick={() => setView('areas')}>Areas</button>
            <button aria-pressed={view === 'rings' || view === 'ring'} onClick={() => setView('rings')}>Progress</button>
          </div>
          <button className="goals-back" onClick={goBack}>‹ {backTo === 'rings' ? 'Progress' : 'All areas'}</button>
          <div className="goals-side">
            <GoalSquare
              goal={goal}
              areas={areas}
              mine={mine}
              open={panel.kind === 'today' ? 'today' : panel.kind === 'area' ? panel.at : undefined}
              onOpen={(tile) => (tile === 'today' ? open('today') : open('area', tile))}
            />
            <div className="goals-more">{viewLink}{planLink}</div>
            <Rings rings={rings} open={panel.kind === 'ring' ? panel.at : undefined} onOpen={mine ? (at) => open('ring', at) : undefined} />
          </div>
          {/* The key starts each panel afresh, and a new day too. */}
          <section className="goals-panel" key={`${view} ${panel.at} ${today}`} tabIndex={-1} data-read-skip>
            {panel.kind === 'today' ? (
              <TodayPanel goal={goal} today={today} actions={actions} yesterday={progress?.yesterday} ticks={ticks} />
            ) : panel.kind === 'area' ? (
              <AreaPanel area={areas[panel.at]} actions={inArea(panel.at)} ticks={ticks} />
            ) : panel.kind === 'plan' ? (
              goals.progress && <PlanPanel planner={goals.planner} progress={goals.progress} />
            ) : progress && ticks ? (
              <RingPanel ring={rings[panel.at]} at={panel.at} progress={progress} actions={actions} ticks={ticks} />
            ) : null}
          </section>
        </div>
      )}
      <ForTheChat goals={goals} ticks={ticks} />
    </main>
  )
}

const Goals = ({ loggedIn }: SiteProps) => {
  const { goals, problem, ticks, missed } = useGoals(loggedIn)
  if (!goals && !problem) return <Loader />
  if (!goals) return <main className="page"><PageHeader eyebrow="What I’m working on" title="Goals" subtitle={problem} /></main>
  return (
    <>
      <Board goals={goals} ticks={ticks} />
      <p className="goals-missed" role="alert">{missed}</p>
    </>
  )
}

export default Goals
