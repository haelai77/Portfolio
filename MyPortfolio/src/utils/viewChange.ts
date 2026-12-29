/** Moving from one view to another, using the browser's view transitions. The movements are in index.css, under "Page change". */

const still = window.matchMedia('(prefers-reduced-motion: reduce)')

export const canMove = () => !still.matches && !!document.startViewTransition

/** Which movement: `down` and `up` unroll the page from that side, `fade` changes it where it is. */
type Way = 'up' | 'down' | 'fade'

/** Do `update`, which must change the page before it returns, as part of a movement. */
export function move(way: Way, update: () => void) {
  document.documentElement.dataset.way = way
  // Overtaken by the next change, or the tab is hidden: the page is still changed.
  document.startViewTransition(update).ready.catch(() => {})
}
