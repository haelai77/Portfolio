import { lazy, startTransition, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import type { PageAction } from '@utils/chat'
import { ALL_PAGES, PENNYPINCH } from '@utils/pages'
import { usePageChange } from '@utils/usePageChange'
import { later } from '@utils/later'
import { Navbar } from '../components'
import { useLandscape } from '../components/Landscape/useLandscape'
import ChatButton from '../components/Chat/ChatButton'

// Loaded when it's first opened.
const loadChat = () => import('../components/Chat/Chat')
const Chat = lazy(loadChat)
const VIEWS = ALL_PAGES.map((page) => ({ ...page, View: later(page.view) }))
const OWNER_KEY = 'pennypinch-owner' // set once this browser has been signed in to PennyPinch

const App = () => {
  const location = usePageChange()
  const { pathname } = location
  const pageContentRef = useRef<HTMLDivElement | null>(null)
  const landscape = useLandscape()
  // Only decides whether the chat offers the PIN or the login; the API checks the sign-in itself.
  const [owner, setOwner] = useState(() => localStorage.getItem(OWNER_KEY) !== null)
  const [unlocked, setUnlocked] = useState(false) // the PIN was given: show amounts, and the chat may use my data
  const [chat, setChat] = useState<'unused' | 'open' | 'closed' | 'away'>('unused') // away: closed by pressing the page
  const [chatBusy, setChatBusy] = useState(false)
  const onAway = useCallback(() => setChat('away'), [])
  const [reading, setReading] = useState(false) // the other pages are drawn, for the chat
  const [action, setAction] = useState<PageAction | null>(null) // what the chat last asked PennyPinch to show
  const navigate = useNavigate()

  /** Remember whether this browser is signed in, so the chat can ask for the PIN next time. */
  const onSignedIn = useCallback((signedIn: boolean) => {
    if (signedIn) localStorage.setItem(OWNER_KEY, '1')
    else localStorage.removeItem(OWNER_KEY)
    setOwner(signedIn)
  }, [])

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
    // Drawing every page, or clearing them away, holds up the browser: wait until the chat and the page have stopped moving.
    const wait = setTimeout(() => startTransition(() => setReading(chat === 'open')), chat === 'open' ? 500 : 1000)
    return () => clearTimeout(wait)
  }, [chat])

  useEffect(() => {
    if (pathname !== PENNYPINCH) setAction(null) // done with: don't repeat it on the next visit
  }, [pathname])

  useEffect(() => {
    pageContentRef.current?.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname])

  // Kept between renders, so opening or closing the chat doesn't redraw every page.
  const routes = useMemo(() => {
    const site = { landscape, unlocked, setUnlocked, onSignedIn, action }
    return (
    <>
      {VIEWS.map(({ path, View }) => (
        <Route key={path} path={path} element={<View {...site} />} />
      ))}
      {/* Its old address, which is on CVs already sent out. */}
      <Route path="/pennypinch" element={<Navigate to={PENNYPINCH + window.location.hash} replace />} />
      <Route path="*" element={<div>Not Found</div>} />
    </>
    )
  }, [unlocked, onSignedIn, action, landscape])

  // While the chat is open, the other pages are drawn out of sight so it can read them. Any page in
  // the list is picked up, with whatever is on it.
  const unseenPages = useMemo(
    () =>
      reading &&
      ALL_PAGES.filter((p) => p.path !== pathname).map(({ path }) => (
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

        {chat === 'open' ? null : chatButton}
        {chat === 'unused' ? null : (
          <Suspense fallback={chat === 'open' ? chatButton : null}>
            <Chat
              open={chat === 'open'}
              onClose={() => setChat('closed')}
              onAway={onAway}
              busy={chatBusy}
              setBusy={setChatBusy}
              owner={owner}
              unlocked={unlocked}
              onUnlock={() => setUnlocked(true)}
              onPage={onPage}
            />
          </Suspense>
        )}
      </div>
  )
}

export default App
