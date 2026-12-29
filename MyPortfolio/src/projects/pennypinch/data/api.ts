/**
 * PennyPinch API client: the full forecast when signed in, otherwise the public preview.
 *
 * In development the Vite proxy serves /api from the local backend (VITE_PENNYPINCH_API unset).
 * Once deployed, VITE_PENNYPINCH_API is the API's origin and the Cloudflare Access cookie is sent.
 */

export const API = import.meta.env.VITE_PENNYPINCH_API ?? ''

/** One forecast day; amounts arrive as decimal strings. */
export type ForecastDay = { day: string; balance: string; low: string | null; high: string | null }

/** A recurring payment the rules expect; amount is signed (negative is money out). */
export type ScheduledPayment = {
  day: string
  payee: string
  amount: string
  category: string | null
  account_id: number | null
}

/** GET /api/forecast, trimmed to what the chart uses. */
export type Forecast = {
  currency: string
  as_of: string
  starting_balance: string
  history: { day: string; balance: string }[]
  days: ForecastDay[]
  chronos: ForecastDay[] | null
  scheduled: ScheduledPayment[]
  lowest: ForecastDay // of the rules forecast
  goes_below_zero: boolean
  synced_at: string | null
}

/** One line of the forecast's shape on the shared 0–1 scale. */
export type PreviewLine = { balance: number[]; low: (number | null)[]; high: (number | null)[] }

/** GET /api/public/preview: what the logged-out page draws. Shapes, shares, counts and timing
 *  only: no amounts, names or dates ever reach a logged-out browser. */
export type Preview = {
  forecast: { start: number; history: number[]; rules: PreviewLine; chronos: PreviewLine | null } | null
  accounts: { bank: string; kind: Account['kind']; account_type: string | null; share: number }[]
  payments: { x: number; incoming: boolean; big: boolean; account: number | null }[]
  transaction_count: number
  synced_at: string | null
}

export type Loaded = { kind: 'full'; forecast: Forecast } | { kind: 'preview'; preview: Preview }

/** Fetch JSON from the API. A login redirect or any non-2xx answer throws. */
async function getJson<T>(path: string): Promise<T> {
  // redirect: 'manual' turns Access's redirect to its login page into a plain failure.
  const response = await fetch(`${API}${path}`, { credentials: 'include', redirect: 'manual' })
  if (!response.ok) throw new Error(`${path}: ${response.status || 'redirected to login'}`)
  return response.json() as Promise<T>
}

/** The public preview: shapes and shares, no amounts. */
export function loadPreview(): Promise<Preview> {
  return getJson<Preview>('/api/public/preview')
}

/** The real forecast if this browser is signed in, otherwise the public preview. */
export async function loadForecast(): Promise<Loaded> {
  try {
    return { kind: 'full', forecast: await getJson<Forecast>('/api/forecast') }
  } catch {
    return { kind: 'preview', preview: await loadPreview() }
  }
}

/** One connection's outcome from POST /api/sync. */
export type SyncResult = {
  bank: string
  status: 'synced' | 'reconnect_required' | 'unavailable' | 'limit_reached' | 'failed'
  message: string | null
}

/** Sync every bank and Trading 212 now. Only works when signed in. */
export async function syncNow(): Promise<SyncResult[]> {
  const response = await fetch(`${API}/api/sync`, {
    method: 'POST',
    credentials: 'include',
    redirect: 'manual',
  })
  if (!response.ok) throw new Error(`sync: ${response.status || 'redirected to login'}`)
  return response.json() as Promise<SyncResult[]>
}

/** What the server said about a PIN: right, wrong, locked after too many wrong, or none set. */
export type RevealAnswer = 'ok' | 'wrong' | 'locked' | 'unset'

/** Check the PIN that shows real amounts (POST /api/reveal). */
export async function revealAmounts(pin: string): Promise<RevealAnswer> {
  const response = await fetch(`${API}/api/reveal`, {
    method: 'POST',
    credentials: 'include',
    redirect: 'manual',
    body: new URLSearchParams({ pin }), // a form: JSON would need a CORS preflight, which Access refuses
  })
  const answers: Record<number, RevealAnswer> = { 204: 'ok', 403: 'wrong', 422: 'wrong', 429: 'locked', 503: 'unset' }
  const answer = answers[response.status]
  if (!answer) throw new Error(`reveal: ${response.status || 'redirected to login'}`)
  return answer
}

/** Cloudflare Access signs the browser in on the way to /api/login, which sends it back here. */
export const loginUrl = (next = window.location.href) =>
  `${API}/api/login?next=${encodeURIComponent(next)}`

/** How far back a change is measured. */
export type Period = 'day' | 'week' | 'month' | 'year'

/** One synced account from GET /api/accounts. `past` is its balance that long before the last sync. */
export type Account = {
  id: number
  bank: string
  display_name: string
  kind: 'account' | 'investment'
  account_type: string
  currency: string
  balance: { current: string } | null
  past?: Record<Period, string | null> // missing from an older API
}

/** One transaction from GET /api/transactions; amount is signed (negative is money out). */
export type Transaction = {
  id: number
  account_id: number
  booked_at: string
  amount: string
  currency: string
  description: string
  merchant_name: string | null
  is_pending: boolean
}

/** Every synced account. Signed in only. */
export const loadAccounts = () => getJson<Account[]>('/api/accounts')

/** One page of transactions with how many there are in all. */
export type TransactionPage = { items: Transaction[]; total: number }

/** Page `page` (1-based, `size` rows each) of every transaction, newest first. */
export const loadTransactions = (page: number, size: number) =>
  getJson<TransactionPage>(`/api/transactions?limit=${size}&page=${page}`)
