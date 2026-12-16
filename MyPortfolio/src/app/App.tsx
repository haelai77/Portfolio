import { lazy, Suspense, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import type { PageAction } from '@utils/chat'
import { PAGES } from '@utils/pages'
import { CV, Home, PennyPinch, Projects, Recipies, SwarmLab } from './pages'
import { DEFAULT_SWARM } from './pages/swarm'
import { Navbar, BoidsBackground } from '../components'
import ChatButton from '../components/Chat/ChatButton'

// Loaded when it's first opened.
const Chat = lazy(() => import('../components/Chat/Chat'))
const OWNER_KEY = 'pennypinch-owner' // set once this browser has been signed in to PennyPinch

const DEFAULT_GLYPHS = 'LEO᯽➤'
// Chinese mode: just the name characters, no symbols.
const CHINESE_GLYPHS = '黎佩德'

const App = () => {
  const { pathname } = useLocation()
  const pageContentRef = useRef<HTMLDivElement | null>(null)
  const [chineseMode, setChineseMode] = useState(true)
  const [swarm, setSwarm] = useState(DEFAULT_SWARM)
  const [cursorReaction, setCursorReaction] = useState(true)
  const [cursorAttract, setCursorAttract] = useState(false)
  // Only decides whether the chat offers the PIN or the login; the API checks the sign-in itself.
  const [owner, setOwner] = useState(() => localStorage.getItem(OWNER_KEY) !== null)
  const [unlocked, setUnlocked] = useState(false) // the PIN was given: show amounts, and the chat may use my data
  const [chat, setChat] = useState<'unused' | 'open' | 'closed' | 'away'>('unused') // away: closed by pressing the page
  const [chatBusy, setChatBusy] = useState(false)
  const onAway = useCallback(() => setChat('away'), [])
  const reading = useDeferredValue(chat === 'open') // just after opening, so that stays smooth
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
      if (PAGES.some((p) => p.path === wanted.path)) navigate(wanted.path)
      return
    }
    setAction(wanted)
    navigate('/pennypinch')
  }

  useEffect(() => {
    if (pathname !== '/pennypinch') setAction(null) // done with: don't repeat it on the next visit
  }, [pathname])

  useEffect(() => {
    pageContentRef.current?.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname])

  // Reveal .fade-up elements as they scroll into view (per route).
  useEffect(() => {
    const root = pageContentRef.current
    if (!root) return
    const els = Array.from(root.querySelectorAll<HTMLElement>('.fade-up'))
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
    if (prefersReduced) {
      els.forEach((el) => el.classList.add('is-visible'))
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        }
      },
      { root, threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    )
    els.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [pathname])

  // Kept between renders, so opening or closing the chat doesn't redraw every page.
  const routes = useMemo(
    () => (
    <>
      <Route path="/" element={<Home />} />
      <Route path="/projects" element={<Projects />} />
      <Route path="/recipies" element={<Recipies />} />
      <Route path="/cv" element={<CV />} />
      <Route
        path="/pennypinch"
        element={
          <PennyPinch unlocked={unlocked} setUnlocked={setUnlocked} onSignedIn={onSignedIn} action={action} />
        }
      />
      <Route
        path="/settings"
        element={
          <SwarmLab
            swarm={swarm}
            setSwarm={setSwarm}
            cursorReaction={cursorReaction}
            setCursorReaction={setCursorReaction}
            cursorAttract={cursorAttract}
            setCursorAttract={setCursorAttract}
          />
        }
      />
      <Route path="*" element={<div>Not Found</div>} />
    </>
    ),
    [unlocked, onSignedIn, action, swarm, cursorReaction, cursorAttract],
  )

  // While the chat is open, the other pages are drawn out of sight so it can read them. Any page in
  // the menu is picked up, with whatever is on it.
  const unseenPages = useMemo(
    () =>
      reading &&
      PAGES.filter((p) => p.path !== pathname).map(({ path }) => (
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
      onOpen={() => setChat('open')}
    />
  )

  return (
      <div className="container--NavAndPageContent">
        <Navbar chineseMode={chineseMode} onToggleName={() => setChineseMode((on) => !on)} />

        <div className="container--pageShell">
          <BoidsBackground
            color="--color-boids"
            glyph={chineseMode ? CHINESE_GLYPHS : DEFAULT_GLYPHS}
            cursorReaction={cursorReaction}
            cursorAttract={cursorAttract}
            {...swarm}
          />
          <div className="container--pageContent" ref={pageContentRef} data-page={pathname}>
            <Routes>{routes}</Routes>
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
