/** The settings behind "Plan my week", kept in this browser, and the goals that go with them. */

import { useEffect, useState } from 'react'
import { savedPlan, savePlan } from '@utils/planStore'
import { loadWeek, type Planner, type Progress } from './api'
import { mondayOf } from './days'
import type { Settings, Week } from './planWords'

/** What was saved, over what the API starts with. Weeks that are over are dropped. */
function begin(planner: Planner, today: string): Settings {
  const saved = (savedPlan() ?? {}) as Partial<Settings>
  return {
    work: { ...planner.work, ...saved.work },
    climbing: { ...planner.climbing, ...saved.climbing },
    rules: saved.rules ?? planner.rules.map((text) => ({ text, on: true })),
    travel: saved.travel ?? '',
    plans: Object.fromEntries(Object.entries(saved.plans ?? {}).filter(([monday]) => monday >= mondayOf(today))),
  }
}

export function usePlanSettings(planner: Planner, today: string) {
  const [settings, setSettings] = useState(() => begin(planner, today))
  const change = (part: Partial<Settings>) => {
    const next = { ...settings, ...part }
    setSettings(next)
    savePlan(next)
  }
  return { settings, change }
}

/** The week's goals as JSON, fetched ahead: a browser only lets a page copy or open a tab straight after a press. They're
 *  fetched again after a tick. */
export function useWeek(week: Week, progress: Progress) {
  const [got, setGot] = useState<{ week: Week; json?: string }>()
  const [tries, setTries] = useState(0)
  useEffect(() => {
    let gone = false
    loadWeek(week).then(
      (json) => gone || setGot({ week, json }),
      () => gone || setGot({ week }),
    )
    return () => {
      gone = true
    }
  }, [week, progress, tries])
  const mine = got?.week === week ? got : undefined
  return { json: mine?.json, failed: !!mine && !mine.json, retry: () => { setGot(undefined); setTries(tries + 1) } }
}
