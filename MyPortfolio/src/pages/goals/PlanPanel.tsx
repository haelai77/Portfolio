/** "Plan my week": when I'm busy and how I like a week planned, put into words for an AI and copied with my goals. */

import { useState, type FormEvent, type ReactNode } from 'react'
import type { Planner, Progress } from './api'
import { addDays, DAYS, shortDate } from './days'
import { asText, dayKind, hoursLong, planWords, problemWith, summaries, weekOf, type Settings, type Week } from './planWords'
import { usePlanSettings, useWeek } from './usePlan'
import './PlanPanel.css'

const KIND = { work: 'Work', off: 'Off', holiday: 'Holiday' }

/** A section that opens and closes, with a line about it while it's closed. */
const Fold = ({ name, line, children }: { name: string; line: string; children: ReactNode }) => (
  <details className="plan-fold">
    <summary><h3>{name}</h3><span>{line}</span></summary>
    <div className="plan-inside">{children}</div>
  </details>
)

const Row = ({ name, children }: { name: string; children: ReactNode }) => (
  <div className="plan-row" role="group" aria-label={name}><span>{name}</span><div>{children}</div></div>
)

type StepperProps = { value: number; by: number; min: number; max: number; show: (value: number) => string; onChange: (value: number) => void }
const Stepper = ({ value, by, min, max, show, onChange }: StepperProps) => (
  <span className="plan-stepper">
    <button aria-label="Less" onClick={() => onChange(Math.max(min, value - by))}>−</button>
    <output>{show(value)}</output>
    <button aria-label="More" onClick={() => onChange(Math.min(max, value + by))}>+</button>
  </span>
)

/** The week as seven tiles. Pressing one turns work on or off for that day of every week. */
const WeekStrip = ({ settings: { work, climbing }, today, week, onDays }: { settings: Settings; today: string; week: Week; onDays: (days: number[]) => void }) => {
  const { monday, from } = weekOf(today, week)
  return (
    <div className="plan-days" role="group" aria-label="Workdays">
      {DAYS.map((name, i) => {
        const day = addDays(monday, i)
        const kind = dayKind(work, day)
        const works = work.days.includes(i)
        const climb = i === climbing.first || i === climbing.second ? 'Climb' : climbing.second === 'weekend' && i > 4 ? 'Climb?' : ''
        return (
          <button
            key={name}
            aria-pressed={works}
            data-kind={kind ?? undefined}
            data-past={day < from || undefined}
            onClick={() => onDays(works ? work.days.filter((d) => d !== i) : [...work.days, i].sort())}
          >
            {name.slice(0, 3)}
            <b>{Number(day.slice(8))}</b>
            <small>{kind && KIND[kind]}<i>{climb}</i></small>
          </button>
        )
      })}
    </div>
  )
}

const Rules = ({ rules, onChange }: { rules: Settings['rules']; onChange: (rules: Settings['rules']) => void }) => {
  const [text, setText] = useState('')
  const add = (e: FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    onChange([...rules, { text: text.trim(), on: true }])
    setText('')
  }
  return (
    <>
      {rules.map((rule, i) => (
        <div className="plan-rule" key={i}>
          <label className="goals-row">
            <input
              type="checkbox"
              className="goals-tick"
              checked={rule.on}
              onChange={(e) => onChange(rules.map((r, at) => (at === i ? { ...r, on: e.target.checked } : r)))}
            />
            <span>{rule.text}</span>
          </label>
          <button aria-label={`Remove: ${rule.text}`} title="Remove" onClick={() => onChange(rules.filter((_, at) => at !== i))}>×</button>
        </div>
      ))}
      <form className="plan-add" onSubmit={add}>
        <input aria-label="Another rule" placeholder="No study after climbing" value={text} onChange={(e) => setText(e.target.value)} />
        <button className="btn btn--ghost">Add</button>
      </form>
    </>
  )
}

const PlanPanel = ({ planner, progress }: { planner: Planner; progress: Progress }) => {
  const { today } = progress
  const [week, setWeek] = useState<Week>('this')
  const [said, setSaid] = useState('') // what came of the last press
  const { settings, change } = usePlanSettings(planner, today)
  const { json, failed, retry } = useWeek(week, progress)
  const { work, climbing, travel, rules, plans } = settings
  const { monday, from, to } = weekOf(today, week)
  const problem = problemWith(settings)
  const words = problem ? undefined : planWords(settings, today, week)
  const line = summaries(settings, monday)
  const all = words && json && `${asText(words)}\n\n${json}`

  const set = (part: Partial<Settings>) => {
    setSaid('')
    change(part)
  }
  const setWork = (part: Partial<Settings['work']>) => set({ work: { ...work, ...part } })
  const setClimbing = (part: Partial<Settings['climbing']>) => set({ climbing: { ...climbing, ...part } })
  const pickWeek = (week: Week) => {
    setSaid('')
    setWeek(week)
  }

  const copy = () =>
    all && navigator.clipboard.writeText(all).then(
      () => setSaid('Copied. Paste it into Gemini or Claude.'),
      () => setSaid('This browser won’t copy it. Open it in a new tab instead.'),
    )
  const openTab = () => {
    if (!all) return
    const url = URL.createObjectURL(new Blob([all], { type: 'text/plain;charset=utf-8' }))
    window.open(url, '_blank')
    setTimeout(() => URL.revokeObjectURL(url), 60_000) // long enough for the tab to load it
  }

  return (
    <>
      <header className="goals-head goals-head--today">
        <div className="goals-days" role="group" aria-label="Week to plan">
          <button aria-pressed={week === 'this'} onClick={() => pickWeek('this')}>This week</button>
          <button aria-pressed={week === 'next'} onClick={() => pickWeek('next')}>Next week</button>
        </div>
        <h2>Plan my week</h2>
        <p className="goals-big">
          {from === to ? shortDate(from) : `${from.slice(0, 7) === to.slice(0, 7) ? Number(from.slice(8)) : shortDate(from)} to ${shortDate(to)}`}
        </p>
      </header>
      <div className="plan">
        <WeekStrip settings={settings} today={today} week={week} onDays={(days) => setWork({ days })} />
        <p className="plan-hint">Press a day to turn work on or off.</p>

        <Fold name="Plans" line={line.plans}>
          <textarea
            aria-label={`One-off plans ${week} week, one on each line`}
            placeholder="Dentist on Tuesday at 14:00"
            rows={3}
            value={plans[monday] ?? ''}
            onChange={(e) => set({ plans: { ...plans, [monday]: e.target.value } })}
          />
          <p className="plan-hint">One on each line, for {week} week only.</p>
          <Row name="Travel from">
            <input aria-label="Travel from" placeholder="Your town, by car" value={travel} onChange={(e) => set({ travel: e.target.value })} />
          </Row>
        </Fold>

        <Fold name="Work" line={line.work}>
          <Row name="Hours">
            <input type="time" aria-label="Starts" value={work.start} onChange={(e) => setWork({ start: e.target.value })} /> to{' '}
            <input type="time" aria-label="Ends" value={work.end} onChange={(e) => setWork({ end: e.target.value })} />
          </Row>
          <Row name="Commute">
            <Stepper value={work.commute} by={5} min={0} max={120} show={(n) => `${n} min`} onChange={(commute) => setWork({ commute })} /> each way
          </Row>
          <Row name="Dates">
            <input type="date" aria-label="First day of work" value={work.first ?? ''} onChange={(e) => setWork({ first: e.target.value || null })} /> to{' '}
            <input type="date" aria-label="Last day of work" value={work.last ?? ''} onChange={(e) => setWork({ last: e.target.value || null })} />
          </Row>
          <label className="goals-row">
            <input type="checkbox" className="goals-tick" checked={work.bank_holidays_off} onChange={(e) => setWork({ bank_holidays_off: e.target.checked })} />
            <span>Bank holidays are days off</span>
          </label>
        </Fold>

        <Fold name="Climbing" line={line.climbing}>
          <Row name="Days">
            <select aria-label="First day" value={climbing.first} onChange={(e) => setClimbing({ first: Number(e.target.value) })}>
              {DAYS.map((day, i) => <option key={day} value={i}>{day}</option>)}
            </select>{' '}
            and{' '}
            <select
              aria-label="Second day"
              value={climbing.second}
              onChange={(e) => setClimbing({ second: e.target.value === 'weekend' ? 'weekend' : Number(e.target.value) })}
            >
              <option value="weekend">Saturday or Sunday</option>
              {DAYS.map((day, i) => <option key={day} value={i}>{day}</option>)}
            </select>
          </Row>
          <Row name="Length">
            <Stepper value={climbing.hours} by={0.5} min={0.5} max={5} show={hoursLong} onChange={(hours) => setClimbing({ hours })} />
          </Row>
        </Fold>

        <Fold name="Rules" line={line.rules}>
          <Rules rules={rules} onChange={(rules) => set({ rules })} />
        </Fold>

        <section className="plan-preview">
          <h3>Preview</h3>
          <div>
            {words ? (
              <div className="plan-words">
                <p>{words.opening}</p>
                {words.parts.map(({ heading, lines }) => (
                  <div key={heading}>
                    <h4>{heading}</h4>
                    <ul>{lines.map((line, i) => <li key={i}>{line}</li>)}</ul>
                  </div>
                ))}
                <p className="plan-hint">{failed ? 'Your goals can’t be loaded right now.' : json ? 'Then all your goals, as JSON.' : 'Loading your goals…'}</p>
              </div>
            ) : (
              <p className="plan-problem" role="alert">{problem}</p>
            )}
            <div className="btn-row">
              {failed ? (
                <button className="btn btn--primary" onClick={retry}>Try again</button>
              ) : (
                <>
                  <button className="btn btn--primary" disabled={!all} onClick={copy}>Copy it all</button>
                  <button className="btn btn--ghost" disabled={!all} onClick={openTab}>Open in a new tab</button>
                </>
              )}
            </div>
            <p className="plan-hint" role="status">{said}</p>
          </div>
        </section>
      </div>
    </>
  )
}

export default PlanPanel
