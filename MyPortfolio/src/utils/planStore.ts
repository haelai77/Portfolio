/** Where "Plan my week" (pages/goals) keeps its settings: in this browser only. They say when I'm busy and where I'll be, so
 *  logging out forgets them. */

const KEY = 'plan-my-week'

/** What was saved, or nothing if there's none or it can't be read. */
export function savedPlan(): unknown {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? 'null')
  } catch {
    return null
  }
}

/** Save them. A browser that won't, such as one that's out of space, still has them until the page closes. */
export function savePlan(settings: object) {
  try {
    localStorage.setItem(KEY, JSON.stringify(settings))
  } catch {
    // Nothing to do: the panel works without it.
  }
}

export const forgetPlan = () => localStorage.removeItem(KEY)
