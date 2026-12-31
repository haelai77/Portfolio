import { useCallback, useEffect, useMemo, useState } from 'react'
import { PageHeader } from '@components/index'
import Loader from '@components/Loader/Loader'
import ProjectNav from '@components/ProjectNav/ProjectNav'
import ForecastChart from './chart/ForecastChart'
import {
  loadAccounts,
  loadForecast,
  loadPreview,
  loadTransactions,
  syncNow,
  type Account,
  type Forecast,
  type Loaded,
  type Period,
  type Preview,
  type SyncResult,
} from './data/api'
import { PENNYPINCH } from '@utils/pages'
import type { PageAction } from '@utils/chat'
import { standIns } from './data/standIns'
import { accountStyles, banksBehind, totalBalance, type AccountStyle } from './data/accounts'
import { maskAmounts, money as formatMoney } from './data/money'
import AccountBreakdown from './components/AccountBreakdown'
import Change from './components/Change'
import PaymentList from './components/PaymentList'
import { paymentMarkers } from './chart/payments'
import TransactionList from './components/TransactionList'
import SyncGem from './components/SyncGem'
import SyncLimitSnackbar from './components/SyncLimitSnackbar'
import PinDialog from './components/PinDialog'
import VisitorNote from './components/VisitorNote'
import HowItsBuilt from './components/HowItsBuilt'
import WriteUp from './components/WriteUp'
import { openAtHowItsBuilt, SECTION_ID, showHowItsBuilt } from './data/howItsBuilt'
import './PennyPinch.css'

const SYNC_AFTER_MS = 3_600_000 // opening the page syncs when the data is older than this

/** "3 hr ago" style text for an ISO time. */
function ago(iso: string): string {
  const seconds = (Date.parse(iso) - Date.now()) / 1000
  const units: [Intl.RelativeTimeFormatUnit, number][] = [['day', 86400], ['hour', 3600], ['minute', 60]]
  const format = new Intl.RelativeTimeFormat('en-GB', { numeric: 'auto', style: 'short' })
  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size) return format.format(Math.round(seconds / size), unit)
  }
  return 'just now'
}

/** One line on how the sync went, naming any bank that needs attention. */
function syncSummary(results: SyncResult[]): string {
  const problems = results.filter((r) => r.status !== 'synced')
  if (!results.length) return ''
  if (!problems.length) return `Synced ${results.length} source${results.length === 1 ? '' : 's'}.`
  const what = { reconnect_required: 'needs reconnecting', unavailable: 'is unavailable', failed: 'failed' }
  return problems.map((r) => `${r.bank} ${what[r.status as keyof typeof what]}`).join(' · ')
}

const CHRONOS_DOCS = 'https://amazon-science.github.io/chronos-forecasting/latest/chronos-2/quickstart/'

/** "Thu 24 Dec". */
const longDate = (day: string) =>
  new Date(day).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })

/** "24 Dec", from a time. */
const shortDate = (time: string) => new Date(time).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })

/** Today's balance big with its recent change, then in small where it's heading: the balance in 30 days and the change,
 *  and the lowest point on the way. Chronos-2's view is on the chart. */
function Headline({ forecast, stale, accounts, period }: { forecast: Forecast; stale: boolean; accounts: AccountStyle[]; period: Period }) {
  const money = (v: number) => formatMoney(v, forecast.currency)
  const start = Number(forecast.starting_balance)
  const end = forecast.days.at(-1)
  if (!end) return null
  const endValue = Number(end.balance)
  const change = endValue - start
  // Pounds big, pence small: "£76,160" + ".77".
  const [pounds, pence] = money(start).split('.')
  const lowest = Number(forecast.lowest.balance)

  return (
    <div className="headline">
      <p className="headline__label">
        {stale ? (
          <>
            Balance at last sync, <span className="private">{longDate(forecast.as_of)}</span>
          </>
        ) : (
          'Balance today'
        )}
      </p>
      <div className="headline__now">
        <p className="headline__value private">
          {pounds}
          <span className="headline__pence">.{pence}</span>
        </p>
        {accounts.length ? (
          <p className="headline__recent">
            <Change {...totalBalance(accounts, period)} currency={forecast.currency} period={period} /> past {period}
          </p>
        ) : null}
      </div>
      <p className="headline__facts">
        <span className={`headline__pill ${change < 0 ? 'headline__pill--down' : ''}`}>
          In {forecast.days.length} days <span className="private">{money(endValue)}</span>
          <span className="headline__change private">
            {change < 0 ? '−' : '+'}
            {money(Math.abs(change))}
          </span>
        </span>
        <span className={forecast.goes_below_zero ? 'headline__warning' : undefined}>
          {forecast.goes_below_zero ? 'Goes overdrawn: low' : 'Low'} <span className="private">{money(lowest)}</span> on{' '}
          <span className="private">{longDate(forecast.lowest.day)}</span>
        </span>
      </p>
    </div>
  )
}


/** PennyPinch: my balance forecast, where the money sits and every transaction.
 *  Signed out, the same panels are drawn from the public preview's shapes with made-up, blurred
 *  numbers. Signed in, "Hide amounts" swaps to those same stand-ins (for screen sharing), so no
 *  real figure is left in the page to un-blur. */
type Props = {
  unlocked: boolean // the PIN was given; shared with the chat, and lasts until a reload or "Hide amounts"
  setUnlocked: (unlocked: boolean) => void
  action: PageAction | null // what the chat last asked to show
}

const PennyPinch = ({ unlocked, setUnlocked, action }: Props) => {
  const [data, setData] = useState<Loaded | null>(null)
  const [realAccounts, setRealAccounts] = useState<Account[]>([])
  const [error, setError] = useState<string | null>(null)
  const [syncing, setSyncing] = useState(false)
  const [syncNote, setSyncNote] = useState<string | null>(null)
  const [limited, setLimited] = useState<string[]>([]) // banks refusing more syncs for now
  const [version, setVersion] = useState(0) // bumped after a sync so every panel loads afresh
  const hidden = !unlocked
  const [period, setPeriod] = useState<Period>('day') // how far back the balance changes look
  const [askingPin, setAskingPin] = useState(false)
  const [hiddenPreview, setHiddenPreview] = useState<Preview | null>(null)

  /** The forecast, and when signed in the accounts behind it. */
  const load = useCallback(async () => {
    try {
      const loaded = await loadForecast()
      setData(loaded)
      if (loaded.kind === 'full') setRealAccounts(await loadAccounts())
      return loaded
    } catch (e) {
      setError((e as Error).message)
    }
  }, [])

  /** Sync now, then reload every panel with the new data. */
  const sync = useCallback(async () => {
    setSyncing(true)
    setSyncNote(null)
    setLimited([])
    try {
      const results = await syncNow()
      const refused = results.filter((r) => r.status === 'limit_reached')
      setLimited(refused.map((r) => r.bank))
      setSyncNote(syncSummary(results.filter((r) => !refused.includes(r))))
      await load()
      setVersion((v) => v + 1)
    } catch (e) {
      setSyncNote(`Sync failed (${(e as Error).message}).`)
    } finally {
      setSyncing(false)
    }
  }, [load])

  // On opening the page, show what's there, then sync if it's over an hour old. Only on the live
  // site: a development copy would sync the same banks a second time. And only when it's the page
  // in the address bar: the chat also draws it out of sight to read it.
  useEffect(() => {
    load().then((loaded) => {
      const syncedAt = loaded?.kind === 'full' ? loaded.forecast.synced_at : null
      const onScreen = window.location.pathname === PENNYPINCH
      if (import.meta.env.PROD && onScreen && syncedAt && Date.now() - Date.parse(syncedAt) > SYNC_AFTER_MS) sync()
    })
  }, [load, sync])

  // A link to #how-its-built, such as the CV's, opens there.
  const toHowItsBuilt = window.location.hash === `#${SECTION_ID}`
  useEffect(() => (toHowItsBuilt ? openAtHowItsBuilt() : undefined), [toHowItsBuilt])

  /** Hiding is instant; showing asks for the PIN first. */
  const toggleHidden = () => (hidden ? setAskingPin(true) : setUnlocked(false))

  const signedIn = data?.kind === 'full'

  // Hidden while signed in: fetch the public preview to draw stand-ins from (again after a sync).
  useEffect(() => {
    if (!signedIn) return
    setError(null) // a failed preview while hidden shouldn't linger once the real data is shown
    if (hidden) loadPreview().then(setHiddenPreview, (e: Error) => setError(e.message))
  }, [signedIn, hidden, version])

  // Signed in and shown: the real figures. Otherwise stand-ins with the preview's shapes, and
  // nothing while a hidden view waits for its preview, so real figures never flash up.
  const view = useMemo(() => {
    if (!data) return null
    if (data.kind === 'full' && !hidden) return { forecast: data.forecast, accounts: realAccounts, loadTransactions }
    const preview = data.kind === 'preview' ? data.preview : hiddenPreview
    return preview ? standIns(preview) : null
  }, [data, realAccounts, hidden, hiddenPreview])
  const accounts = useMemo(() => accountStyles(view?.accounts ?? []), [view])
  const forecast = view?.forecast ?? null
  const blurred = !signedIn || hidden
  const focus = blurred ? null : action

  // Scroll to the dates the chat asked for, once they're there. The transaction list scrolls to its own row.
  const ready = forecast !== null && accounts.length > 0
  useEffect(() => {
    if (!ready || focus?.show !== 'dates') return
    document.querySelector('.forecast')?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [focus, ready])

  maskAmounts(blurred) // before the panels below format their amounts
  const syncedAt = forecast?.synced_at ?? null
  // From the real forecast even while hidden (its date isn't secret; the stand-in's is always today).
  const stale = data?.kind === 'full' && Date.now() - Date.parse(data.forecast.as_of) > 2 * 86_400_000
  const behind = data?.kind === 'full' ? banksBehind(realAccounts) : []
  const outdated = behind.length ? ` · ${behind.map((b) => b.bank).join(' and ')} behind` : stale ? ' · out of date' : ''

  return (
    <main className={`page ${blurred ? 'pennypinch-blurred' : ''}`} aria-busy={!view && !error}>
      <PageHeader
        back={{ to: '/projects', label: 'Projects' }}
        title="PennyPinch"
        subtitle={
          <>
            Forecasts my bank balance 30 days ahead from live open-banking data, with a rules engine and the{' '}
            <a className="text-link" href={CHRONOS_DOCS} target="_blank" rel="noreferrer">
              Chronos-2
            </a>{' '}
            model side by side.{' '}
            <button type="button" className="text-link" onClick={showHowItsBuilt}>
              How it's built
            </button>
          </>
        }
        status={
          !data
            ? null
            : signedIn
              ? `${syncedAt ? `Synced ${ago(syncedAt)}` : 'Never synced'}${outdated}`
              : 'Amounts are private'
        }
        actions={
          signedIn ? (
            <>
              <ProjectNav at={PENNYPINCH} />
              <button type="button" role="switch" aria-checked={hidden} className="switch" aria-label="Hide amounts" onClick={toggleHidden} data-agent-off>
                <span className="switch__track" aria-hidden="true">
                  <span className="switch__thumb" />
                </span>
                <span>
                  Hide<span className="switch__more"> amounts</span>
                </span>
              </button>
              <button type="button" className="btn btn--primary sync-button" onClick={sync} disabled={syncing} data-agent-off>
                {syncing ? (
                  <>
                    <SyncGem />
                    Syncing…
                  </>
                ) : (
                  'Sync now'
                )}
              </button>
            </>
          ) : (
            <ProjectNav at={PENNYPINCH} />
          )
        }
      />

      {blurred ? <p className="sr-only">Amounts are hidden: the figures on this page are made up.</p> : null}

      <section className="card fade-up pennypinch">
        {error ? <p className="prose">Couldn't load the forecast ({error}).</p> : null}
        {!error && !data ? <Loader /> : null}
        {data ? (
          <div className="pennypinch__top">
            {forecast ? <Headline forecast={forecast} stale={stale} accounts={accounts} period={period} /> : view ? <p className="prose">No data synced yet.</p> : null}
          </div>
        ) : null}
        {behind.map((b) => (
          <p key={b.bank} className="pennypinch__behind">
            {b.bank} is behind: last synced {shortDate(b.since)}
          </p>
        ))}
        <p className="pennypinch__note" aria-live="polite">
          {syncNote}
        </p>
        {forecast ? <ForecastChart forecast={forecast} focus={focus?.show === 'dates' ? focus : null} /> : null}
      </section>

      {view && forecast && accounts.length ? (
        <>
          <section className="card pennypinch">
            <AccountBreakdown accounts={accounts} currency={forecast.currency} period={period} onPeriod={setPeriod} />
            <PaymentList markers={paymentMarkers(forecast)} accounts={accounts} />
          </section>
          <section className="card pennypinch">
            <TransactionList
              key={`${version}-${hidden}`}
              accounts={accounts}
              load={view.loadTransactions}
              focus={focus?.show === 'transaction' ? focus : null}
            />
          </section>
        </>
      ) : null}
      <HowItsBuilt />
      <WriteUp />
      <ProjectNav at={PENNYPINCH} />
      {limited.length ? <SyncLimitSnackbar banks={limited} onDismiss={() => setLimited([])} /> : null}
      {data?.kind === 'preview' && !toHowItsBuilt ? <VisitorNote /> : null}
      {askingPin ? (
        <PinDialog
          onUnlock={() => {
            setAskingPin(false)
            setUnlocked(true)
          }}
          onClose={() => setAskingPin(false)}
        />
      ) : null}
    </main>
  )
}

export default PennyPinch
