/** Cloudflare Web Analytics: counts visits without cookies, and follows the router from page to page by itself. It leaves out
 *  any browser I've logged in on, even once I've logged out. */

const KEY = 'not-counted'

let counted: Promise<unknown> = Promise.resolve()
/** Settles once this visit has been counted under the address it came to (or can't be), so the address can change. */
export const whenCounted = () => counted

function isMine() {
  try {
    return localStorage.getItem(KEY) !== null
  } catch {
    return false
  }
}

/** Start counting this visit. Only in the published site, whose .env.production has the token. */
export function countVisit() {
  const token = import.meta.env.VITE_ANALYTICS
  if (!token || isMine()) return
  const script = document.createElement('script')
  script.type = 'module'
  script.src = 'https://static.cloudflareinsights.com/beacon.min.js'
  script.dataset.cfBeacon = JSON.stringify({ token })
  counted = new Promise((done) => {
    script.onerror = done // an ad blocker
    // It sends the address just after the page has loaded. This is asked for later, so it runs later.
    const afterIt = () => setTimeout(done)
    script.onload = () => (document.readyState === 'complete' ? afterIt() : window.addEventListener('load', afterIt))
  })
  document.body.append(script)
}

/** This browser is mine: leave it out from the next time the site is loaded. */
export function leaveMeOut() {
  try {
    localStorage.setItem(KEY, 'yes')
  } catch {
    // Nothing to do: it's counted like anyone else's.
  }
}
