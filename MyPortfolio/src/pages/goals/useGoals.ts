/** The goals, and ticking them off. */

import { useEffect, useState } from 'react'
import { loadGoals, sendTick, type Goals, type Tick } from './api'

/** What's ticked, and how to change it. The day is today unless another is given. Visitors have none of this. */
export type Ticks = {
  isDone: (action: string, day?: string) => boolean
  tick: (action: string, done: boolean, day?: string) => void
}

export function useGoals(loggedIn: boolean | undefined) {
  const [goals, setGoals] = useState<Goals>()
  const [problem, setProblem] = useState('') // why there are no goals
  const [unsent, setUnsent] = useState<Tick[]>([]) // shown as done already, over what the API last said
  const [missed, setMissed] = useState('') // why the last tick was taken back

  useEffect(() => {
    if (loggedIn === undefined) return
    const load = () =>
      loadGoals(loggedIn).then(setGoals, (error: Error) =>
        setProblem(error.message.endsWith(' 404') ? 'The goals aren’t up yet.' : 'The goals can’t be loaded right now. Please try again later.'),
      )
    // The day may have changed while the page was out of sight.
    const onReturn = () => void (document.hidden || load())
    load()
    document.addEventListener('visibilitychange', onReturn)
    return () => document.removeEventListener('visibilitychange', onReturn)
  }, [loggedIn])

  useEffect(() => {
    const wait = setTimeout(() => setMissed(''), 8000)
    return () => clearTimeout(wait)
  }, [missed])

  const progress = goals?.progress
  const ticks: Ticks | undefined = progress && {
    isDone: (action, day = progress.today) =>
      unsent.filter((tick) => tick.action === action && tick.day === day).at(-1)?.done ??
      (day === progress.today ? progress : progress.yesterday).done.includes(action),
    tick: (action, done, day = progress.today) => {
      const tick = { action, done, day }
      setMissed('')
      setUnsent((ticks) => [...ticks, tick])
      sendTick(tick)
        .then(
          (progress) => setGoals((goals) => (goals?.progress ? { ...goals, progress } : goals)),
          () => setMissed('That didn’t save, so I’ve put it back. Please try again.'),
        )
        .finally(() => setUnsent((ticks) => ticks.filter((t) => t !== tick)))
    },
  }
  return { goals, problem, ticks, missed }
}
