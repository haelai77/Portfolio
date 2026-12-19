/** The fishing game, played from the robot's rod in the landscape. The camera moves in on the boat, and then the whole picture
 *  is one button. The first time, the first fish is a lesson. */

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { getLandscape, type Play } from '../Landscape/landscape'
import { THEMES } from '../Landscape/themes'
import type { LandscapeChoice } from '../Landscape/useLandscape'
import CatchCard from './CatchCard'
import { biggest, loadCatches, logCatch } from './catches'
import { hatch, painter, TALL, WIDE, type Fish } from './fish'
import Controls, { type Down } from './Controls'
import { cast, press, release, SHADOW_SECONDS, step, type Game } from './game'
import { SPECIES } from './species'
import './Fishing.css'

const LEARNT = 'fishing-learnt'
const HANG_SECONDS = 2.2 // how long a catch is shown off before its card comes up
const FREE_SECONDS = 2.4 // to watch it swim off and the line go back in, before moving out
const TIGHT = 0.7 // strain at which the line turns red and it's time to let go
const FRAYING = 0.84 // and at which it's about to snap
const REST: Play = { dip: 0, pull: 0, strain: 0, near: 0, shade: 0, ring: null, fish: null, bite: false, fraying: false, snapped: false }
const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches // then there's no ring to chase

/** What the game is, for screen readers and the chat, which can't see it. */
const ABOUT = (
  <p className="sr-only">
    “Go fishing” starts a fishing game with the robot on the boat. When the float goes under, click and hold (or hold space) to reel. Let go when
    the line turns red, or it snaps, but not for long, or the fish gets away. When a ring appears, let go as the red mark crosses the gold. Each catch shows a card about the fish, then
    goes back in the water. There are {SPECIES.length} real fish to find. “My catches” shows the ones found so far. Escape stops.
  </p>
)

/** How the rod, float and ring look at this point in the game. */
function pose({ phase, left, strain, reeled, lunge, event }: Game): Play {
  if (phase === 'waiting') return { ...REST, snapped: event === 'snapped', shade: left < SHADOW_SECONDS ? 1 - left / SHADOW_SECONDS : 0 }
  if (phase === 'bite') return { ...REST, bite: true, dip: 1, pull: 0.25, shade: 1 }
  if (phase === 'freed') return REST
  const hooked = { ...REST, dip: 1, shade: 1 }
  if (lunge) return { ...hooked, pull: 1, ring: lunge }
  return { ...hooked, pull: 0.35 + strain * 0.5, strain: strain > TIGHT ? 1 : strain / TIGHT / 2, near: reeled, fraying: strain > FRAYING }
}

/** One line about what to do now. */
function prompt({ phase, left, news, lunge, strain, reeled }: Game): string {
  if (strain > TIGHT && phase === 'reeling' && !lunge) return strain > FRAYING ? 'About to snap!' : news ? 'Missed. Let the line rest' : 'Let go!'
  if (news) return news
  if (phase === 'waiting') return left < SHADOW_SECONDS ? 'Here comes one' : 'Wait for a bite'
  if (phase === 'bite') return 'Hold now!'
  if (phase === 'caught') return 'Got it!'
  if (phase === 'freed') return 'Off it goes'
  if (lunge) return 'Let go on the gold'
  return reeled < 0.12 ? 'Hold! It’s getting away' : 'Hold to reel'
}

/** What to do now, for someone who hasn't played. */
function lesson({ phase, lunge, strain, event, news }: Game): string {
  if (phase === 'waiting') return 'Watch the float. Don’t press until it goes under'
  if (phase === 'bite') return 'A bite! Hold now'
  if (lunge) return 'Keep holding. Let go when red meets gold'
  if (strain > TIGHT) return 'Let go! A red line is about to snap'
  if (event === 'miss' && news) return news
  if (event === 'hit') return 'That’s it. Hold again to bring it in'
  return 'Hold to reel. Let go when the line turns red'
}

/** The fish as it hangs from the rod. */
function portrait(fish: Fish) {
  const image = new ImageData(WIDE, TALL)
  painter(fish).paint(0.4, image.data)
  return image
}

const Fishing = ({ landscape }: { landscape: LandscapeChoice }) => {
  const { spots, painting, setPainting, theme } = landscape
  const night = !!THEMES[theme].dark
  const [game, setGame] = useState<Game | null>(null)
  const [shown, setShown] = useState<{ fish: Fish; fresh: boolean } | null>(null)
  const [catches, setCatches] = useState(loadCatches)
  const [down, setDown] = useState<Down>('')
  const holding = useRef(false)
  const scene = useRef<HTMLButtonElement>(null)
  const start = useRef<HTMLButtonElement>(null)
  const playing = !!game
  const phase = game?.phase
  const paused = !!shown

  const stop = useCallback(() => {
    holding.current = false
    setDown('')
    setGame(null)
    setTimeout(() => start.current?.focus({ preventScroll: true }))
  }, [])
  const letGo = useCallback(() => {
    if (holding.current) setGame((g) => g && release(g, night))
    holding.current = false
    setDown('')
  }, [night])

  // Move in on the boat, and back out afterwards.
  useEffect(() => {
    if (!playing) return
    const picture = scene.current!.getBoundingClientRect()
    const seen = scene.current!.closest('.hero')!.getBoundingClientRect()
    const { play } = getLandscape(setPainting)
    play({ close: true, middle: (seen.left + seen.width / 2 - picture.left) / picture.width })
    scene.current!.focus({ preventScroll: true })
    scene.current!.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' })
    return () => {
      play(REST)
      play({ close: false })
    }
  }, [playing, setPainting])

  // The game's clock. It stops while a card is up, or with the page out of sight.
  useEffect(() => {
    if (!playing || paused) return
    let id = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      setGame((g) => g && step(g, dt, holding.current, night, !still))
      id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    const away = ['pointerup', 'pointercancel', 'blur']
    away.forEach((name) => window.addEventListener(name, letGo))
    return () => {
      cancelAnimationFrame(id)
      away.forEach((name) => window.removeEventListener(name, letGo))
    }
  }, [playing, paused, night, letGo])

  useEffect(() => {
    if (game && game.phase !== 'caught') getLandscape(setPainting).play(pose(game))
  }, [game, setPainting])

  // A catch hangs from the rod for a moment, then its card comes up.
  const species = game?.fish
  useEffect(() => {
    if (phase !== 'caught' || !species) return
    const fish = hatch(species, Math.floor(Math.random() * 1e6))
    localStorage.setItem(LEARNT, 'yes')
    holding.current = false
    getLandscape(setPainting).play({ ...REST, fish: portrait(fish) })
    setCatches((before) => logCatch(before, fish)) // now, so quitting early doesn't lose it
    const wait = setTimeout(() => setShown({ fish, fresh: true }), HANG_SECONDS * 1000)
    return () => clearTimeout(wait)
  }, [phase, species, setPainting])

  // Once it's back in the water, the game is over.
  useEffect(() => {
    if (phase !== 'freed') return
    const wait = setTimeout(stop, FREE_SECONDS * 1000)
    return () => clearTimeout(wait)
  }, [phase, stop])

  if (!spots || (painting && !game)) return ABOUT

  const at = ([x, y]: [number, number]) => ({ '--x': `${x * 100}%`, '--y': `${y * 100}%` }) as React.CSSProperties
  const begin = (learn = !localStorage.getItem(LEARNT)) => setGame(cast(night, 0, learn))
  /** The one button goes down. */
  const push = (by: Down) => {
    if (!game) return
    setDown(by)
    holding.current = game.phase === 'bite' || game.phase === 'reeling'
    setGame(press(game, night))
  }
  const isPush = ({ key }: KeyboardEvent) => key === ' ' || key === 'Enter'
  const any = biggest(catches).find(Boolean)
  const card = shown && (
    <CatchCard
      {...shown}
      theme={theme}
      catches={catches}
      onPick={(fish) => setShown({ fish, fresh: false })}
      onClose={() => {
        setShown(null)
        if (game) setGame({ ...game, phase: 'freed' })
        setTimeout(() => (scene.current ?? start.current)?.focus({ preventScroll: true }))
      }}
    />
  )

  if (!game)
    return (
      <div className="fishing" style={at(spots.float)}>
        {ABOUT}
        <button ref={start} type="button" className="fishing__start" aria-label="Go fishing" title="Go fishing" onClick={() => begin()}>
          <span>
            {/* a bent rod with its reel, a loose line, and a fish leaping on the end of it */}
            <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4.6 17.5C6.5 10.5 11.5 4.5 21 2.5" />
              <path d="M3.4 21.6 4.8 16.8" strokeWidth="2.8" />
              <circle cx="7.3" cy="17.2" r="1.3" />
              <path d="M21 2.5c-4.5 1.6-6.6 4.2-4.6 5.6 1.9 1.3 3.6 1.8 2.6 3.9" />
              <path d="M19 11.8c.6 2.6-.6 5.400-3.200 6.900-1.900-.8-3.200-2.600-3.200-4.600 1.400-2.200 4.100-3.200 6.400-2.300Z" />
              <path d="M14.200 17.400 11.600 19.200l2.700.4.700 2.400 1.400-3" />
              <path d="M16.900 12.300c-.5.900-.5 1.900 0 2.800" />
              <circle cx="18" cy="13.400" r="0.45" fill="currentColor" stroke="none" />
            </svg>
          </span>
        </button>
        {any && (
          <button
            type="button"
            className="fishing__catches"
            aria-label="My catches"
            title="My catches"
            onClick={() => setShown({ fish: any, fresh: false })}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 12c3-4.500 9-5.500 13.500 0C12 17.500 6 16.500 3 12ZM16.500 12 21 8v8Z" />
              <circle cx="7" cy="11.300" r="0.800" fill="currentColor" stroke="none" />
            </svg>
          </button>
        )}
        {card}
      </div>
    )

  const teaching = game.lesson && game.phase !== 'caught' && game.phase !== 'freed'
  const tight = game.phase === 'reeling' && !game.lunge && game.strain > TIGHT
  /** Leave the lesson, or take it again. */
  const teach = (again: boolean) => {
    if (!again) localStorage.setItem(LEARNT, 'yes')
    begin(again)
    scene.current?.focus({ preventScroll: true })
  }
  return (
    <div className="fishing-close" onKeyDown={(e) => e.key === 'Escape' && !shown && stop()}>
      <button
        ref={scene}
        type="button"
        className="fishing-close__scene"
        aria-label="Fishing rod: press and hold when a fish bites, or hold the space bar"
        onPointerDown={(e) => {
          if (e.button === 0) push('pointer')
        }}
        onMouseDown={(e) => e.preventDefault()} // Safari would drop the focus, and with it the hold
        onContextMenu={(e) => e.preventDefault()} // a long press on a phone
        onKeyDown={(e) => {
          if (!isPush(e)) return
          e.preventDefault()
          if (!e.repeat) push('key')
        }}
        onKeyUp={(e) => isPush(e) && letGo()}
        onBlur={letGo}
      />
      <button type="button" className="fishing-close__stop" style={at(spots.hat)} aria-label="Stop fishing" title="Stop fishing" onClick={stop}>
        <kbd>Esc</kbd>
        <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
          <path d="M8.5 8.5 15.5 15.5M15.5 8.5 8.5 15.5" />
        </svg>
      </button>
      <button type="button" className="fishing__side fishing-close__help" onClick={() => teach(!teaching)}>
        {teaching ? 'Skip tutorial' : 'How to play'}
      </button>
      <div className={`fishing-close__say ${tight ? 'tight' : game.phase}`} style={at(spots.float)}>
        <p aria-live="assertive">{(teaching ? lesson : prompt)(game)}</p>
        {game.phase === 'reeling' && (
          <i
            role="progressbar"
            aria-label="How far in the fish is"
            aria-valuenow={Math.round(game.reeled * 100)}
            style={{ '--full': game.reeled } as React.CSSProperties}
          />
        )}
        {game.phase !== 'caught' && game.phase !== 'freed' && <Controls time={game.phase !== 'waiting' && !tight} down={down} />}
      </div>
      {card}
    </div>
  )
}

export default Fishing
