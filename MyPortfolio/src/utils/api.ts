/** The site's API, which every page and the chat share.
 *
 *  In development the Vite proxy serves /api from the local backend (VITE_API unset). Once deployed, VITE_API is the API's origin
 *  and the Cloudflare Access cookie is sent with each request. */

export const API = import.meta.env.VITE_API ?? ''

/** Ask the API for something. A login redirect or any other failure throws. A `form` is posted: JSON would need a CORS
 *  preflight, which Access refuses. */
export async function call(path: string, form?: Record<string, string>): Promise<Response> {
  const response = await fetch(`${API}${path}`, {
    credentials: 'include',
    redirect: 'manual', // turns Access's redirect to its login page into a plain failure
    ...(form && { method: 'POST', body: new URLSearchParams(form) }),
  })
  if (!response.ok) throw new Error(`${path}: ${response.status || 'redirected to login'}`)
  return response
}

export const getJson = async <T>(path: string): Promise<T> => (await call(path)).json()

const here = () => encodeURIComponent(window.location.href)

/** Cloudflare Access logs the browser in on the way to /api/login, which sends it back here. */
export const loginUrl = () => `${API}/api/login?next=${here()}`

/** Cloudflare's own address for logging out. It only returns to the API's domain, which then sends the browser back here. */
export const logoutUrl = () => `${API}/cdn-cgi/access/logout?returnTo=${encodeURIComponent(`${API}/api/public/return?next=${here()}`)}`
