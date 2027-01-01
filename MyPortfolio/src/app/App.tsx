import { lazy, startTransition, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import type { PageAction } from '@utils/chat'
import { ALL_PAGES, PENNYPINCH } from '@utils/pages'
import { useLoggedIn } from '@utils/useLoggedIn'
import { usePageChange } from '@utils/usePageChange'
import { later } from '@utils/later'
import { Navbar } from '../components'
import LoginChip from '../components/LoginChip/LoginChip'
import { useLandscape } from '../components/Landscape/useLandscape'
import ChatButton from '../components/Chat/ChatButton'
import Snackbar from '../components/Snackbar/Snackbar'

// Loaded when it's first opened.
const loadChat = () => import('../components/Chat/Chat')
const Chat = lazy(loadChat)
const VIEWS = ALL_PAGES.map((page) => ({ ...page, View: later(page.view) }))

/** An address the site doesn't have: go to the home page, and say so. */
const Unknown = ({ onUnknown }: { onUnknown: () => void }) => {
  useEffect(onUnknown, [onUnknown])
  return <Navigate to="/" replace />
}

const App = () => {
  const location = usePageChange()
  const { pathname } = location
  const pageContentRef = useRef<HTMLDivElement | null>(null)
  const landscape = useLandscape()
  const loggedIn = useLoggedIn()
  const [unlocked, setUnlocked] = useState(false) // the PIN was given: show amounts, and the chat may use my data
  const [chat, setChat] = useState<'unused' | 'open' | 'closed' | 'away'>('unused') // away: closed by pressing the page
  const [chatBusy, setChatBusy] = useState(false)
  const onAway = useCallback(() => setChat('away'), [])
  const [reading, setReading] = useState<string[]>([]) // pages drawn out of sight, for the chat to read
  const [action, setAction] = useState<PageAction | null>(null) // what the chat last asked PennyPinch to show
  const navigate = useNavigate()
  const [unknown, setUnknown] = useState(false) // came to an address the site doesn't have
  const onUnknown = useCallback(() => setUnknown(true), [])

  /** Do what the chat asks: open one of the site's pages, or show something on PennyPinch. */
  const onPage = (wanted: PageAction) => {
    if (wanted.show === 'page') {
      if (ALL_PAGES.some((p) => p.path === wanted.path)) navigate(wanted.path)
      return
    }
    setAction(wanted)
    navigate(PENNYPINCH)
  }

  useEffect(() => {
    const ready = (pages: typeof VIEWS) => pages.forEach(({ View }) => View.ready())
    ready(VIEWS.filter((page) => !page.madeWith))
    const wait = setTimeout(() => ready(VIEWS), 3000) // once the first page has settled: PennyPinch's charts are most of the site's code
    return () => clearTimeout(wait)
  }, [])

  useEffect(() => {
    if (pathname !== PENNYPINCH) setAction(null) // done with: don't repeat it on the next visit
  }, [pathname])

  useEffect(() => {
    if (window.location.hash) return // SectionIndex goes to that section
    pageContentRef.current?.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname])

  // Kept between renders, so opening or closing the chat doesn't redraw the page.
  const routes = useMemo(() => {
    const site = { landscape, loggedIn, unlocked, setUnlocked, action }
    return (
    <>
      {VIEWS.map(({ path, View }) => (
        <Route key={path} path={path} element={<View {...site} />} />
      ))}
      {/* Its old address, which is on CVs already sent out. */}
      <Route path="/pennypinch" element={<Navigate to={PENNYPINCH + window.location.hash} replace />} />
      <Route path="*" element={<Unknown onUnknown={onUnknown} />} />
    </>
    )
  }, [loggedIn, unlocked, action, landscape, onUnknown])

  const unseenPages = useMemo(
    () =>
      reading
        .filter((path) => path !== pathname)
        .map((path) => (
          <div key={path} data-page={path} className="unseen-page" inert>
            <Routes location={path}>{routes}</Routes>
          </div>
        )),
    [reading, pathname, routes],
  )

  const chatButton = (
    <ChatButton
      label={unlocked ? 'Ask' : 'Ask about Leo'}
      busy={chatBusy}
      refocus={chat === 'closed'}
      onReach={loadChat}
      onOpen={() => setChat('open')}
    />
  )

  return (
      <div className="container--NavAndPageContent">
        <Navbar />

        <div className="container--pageShell">
          <div className="container--pageContent" ref={pageContentRef} data-page={pathname}>
            <Routes location={location}>{routes}</Routes>
          </div>
          {unseenPages}
        </div>

        <LoginChip loggedIn={loggedIn} />
        {unknown ? (
          <Snackbar onDismiss={() => setUnknown(false)}>
            <span>404: unknown path, so here's the home page</span>
          </Snackbar>
        ) : null}
        {chat === 'open' ? null : chatButton}
        {chat === 'unused' ? null : (
          <Suspense fallback={chat === 'open' ? chatButton : null}>
            <Chat
              open={chat === 'open'}
              onClose={() => setChat('closed')}
              onAway={onAway}
              busy={chatBusy}
              setBusy={setChatBusy}
              loggedIn={loggedIn}
              unlocked={unlocked}
              onUnlock={() => setUnlocked(true)}
              onPage={onPage}
              onRead={(paths) => startTransition(() => setReading(paths))} // in steps, so it doesn't hold up the browser
            />
          </Suspense>
        )}
      </div>
  )
}

export default App
