/** The fishing game, played from the robot's rod in the landscape: one button by the float does everything. */

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { getLandscape, type Play } from '../Landscape/landscape'
import { THEMES } from '../Landscape/themes'
import type { LandscapeChoice } from '../Landscape/useLandscape'
import CatchCard from './CatchCard'
import { loadCatches, biggest, logCatch } from './catches'
import { hatch, type Fish } from './fish'
import { cast, SHADOW_SECONDS, step, strike, type Game } from './game'
import './Fishing.css'

const REST: Play = { dip: 0, pull: 0, near: 0, shade: 0 }
const SAY = {
  waiting: ['Wait for a bite', 'Press when the float goes under'],
  bite: ['Now!', 'Press to hook it'],
  reeling: ['Hold to reel', 'Let go before the line snaps'],
  caught: ['', ''],
}

/** How the rod and float look at this point in the game. */
function pose({ phase, left, strain, reeled }: Game): Play {
  if (phase === 'waiting') return { ...REST, shade: left < SHADOW_SECONDS ? 1 - left / SHADOW_SECONDS : 0 }
  if (phase === 'bite') return { dip: 1, pull: 0.25, near: 0, shade: 1 }
  return { dip: 1, pull: 0.35 + strain * 0.65, near: reeled, shade: 1 }
}

const Fishing = ({ landscape }: { landscape: LandscapeChoice }) => {
  const { float, painting, setPainting, theme } = landscape
  const night = !!THEMES[theme].dark
  const [game, setGame] = useState<Game | null>(null)
  const [shown, setShown] = useState<{ fish: Fish; fresh: boolean } | null>(null)
  const [catches, setCatches] = useState(loadCatches)
  const holding = useRef(false)
  const button = useRef<HTMLButtonElement>(null)
  const playing = !!game

  const stop = useCallback(() => {
    holding.current = false
    setGame(null)
  }, [])

  // The game's clock. It runs only while someone is playing, and stops with the page out of sight.
  useEffect(() => {
    if (!playing) return
    let id = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      setGame((g) => g && step(g, dt, holding.current, night))
      id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    const release = () => (holding.current = false)
    window.addEventListener('pointerup', release)
    window.addEventListener('pointercancel', release)
    window.addEventListener('blur', release)
    return () => {
      cancelAnimationFrame(id)
      window.removeEventListener('pointerup', release)
      window.removeEventListener('pointercancel', release)
      window.removeEventListener('blur', release)
      getLandscape(setPainting).play(REST)
    }
  }, [playing, night, setPainting])

  useEffect(() => {
    if (!game) return
    if (game.phase !== 'caught') return getLandscape(setPainting).play(pose(game))
    const fish = hatch(game.fish, Math.floor(Math.random() * 1e6))
    setCatches((before) => logCatch(before, fish))
    setShown({ fish, fresh: true })
    stop()
  }, [game, setPainting, stop])

  if (!float || (painting && !game)) return null

  /** Take the rod, or pull on it. */
  const press = () => {
    if (!game) return setGame(cast(night))
    holding.current = game.phase === 'bite' || game.phase === 'reeling'
    setGame(strike(game, night))
  }
  const isPull = ({ key }: KeyboardEvent) => key === ' ' || key === 'Enter'
  const [name, hint] = game ? SAY[game.phase] : ['Go fishing', '']
  const any = biggest(catches).find(Boolean)

  return (
    <div className="fishing" style={{ '--x': `${float[0] * 100}%`, '--y': `${float[1] * 100}%` } as React.CSSProperties}>
      <button
        ref={button}
        type="button"
        className={`fishing__rod ${game?.phase ?? ''}`}
        onPointerDown={(e) => e.button === 0 && press()}
        onContextMenu={(e) => e.preventDefault()} // a long press on a phone
        onKeyDown={(e) => {
          if (e.key === 'Escape') stop()
          if (!isPull(e)) return
          e.preventDefault()
          if (!e.repeat) press()
        }}
        onKeyUp={(e) => isPull(e) && (holding.current = false)}
        onBlur={() => (holding.current = false)}
      >
        <span>{name}</span>
      </button>
      {!game && any && (
        <button type="button" className="fishing__side" onClick={() => setShown({ fish: any, fresh: false })}>
          My catches
        </button>
      )}
      {game && (
        <div className="fishing__panel">
          {game.phase === 'reeling' && (
            <>
              <Bar name="Line" value={game.strain} warn={game.strain > 0.7} />
              <Bar name="Fish" value={game.reeled} />
            </>
          )}
          <p>{game.news ?? hint}</p>
          <button type="button" className="fishing__side" onClick={stop}>Stop</button>
        </div>
      )}
      <p className="sr-only" aria-live="assertive">{game && `${name}. ${game.news ?? hint}`}</p>
      {shown && (
        <CatchCard
          {...shown}
          theme={theme}
          catches={catches}
          onPick={(fish) => setShown({ fish, fresh: false })}
          onClose={() => {
            setShown(null)
            button.current?.focus({ preventScroll: true })
          }}
        />
      )}
    </div>
  )
}

/** How strained the line is, or how far in the fish is. */
const Bar = ({ name, value, warn = false }: { name: string; value: number; warn?: boolean }) => (
  <div className={`fishing__bar ${warn ? 'warn' : ''}`}>
    <span>{name}</span>
    <i style={{ '--full': value } as React.CSSProperties} />
  </div>
)

export default Fishing
