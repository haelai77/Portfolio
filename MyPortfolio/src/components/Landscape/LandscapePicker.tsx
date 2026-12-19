/** The landscape's controls, at the top left of the picture: a cog, with the seed and sliders behind it, a dice for a
 *  random landscape, then the colours. */

import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import type { Tune } from './landscape'
import { THEMES, type ThemeName } from './themes'
import { randomSeed, USUAL, type LandscapeChoice } from './useLandscape'
import './LandscapePicker.css'

const DOTS = [
  [8.3, 8.3],
  [15.7, 8.3],
  [12, 12],
  [8.3, 15.7],
  [15.7, 15.7],
]

const SLIDERS: { key: keyof Tune; label: string; min: number; max: number }[] = [
  { key: 'birds', label: 'Birds', min: 0, max: 2 },
  { key: 'flight', label: 'Bird speed', min: 0.4, max: 1.6 },
  { key: 'sail', label: 'Boat speed', min: 0, max: 4 },
]

/** Small line icons for the weather buttons, drawn on a 24-unit square in the text colour. */
const ICONS = {
  snow: 'M12 2.8L12 21.2M14.2 19.5L12 17.6L9.8 19.5M20 7.4L4 16.6M6.6 17.7L7.2 14.8L4.4 13.8M20 16.6L4 7.4M4.4 10.2L7.2 9.2L6.6 6.3M9.8 4.5L12 6.4L14.2 4.5M17.4 6.3L16.8 9.2L19.6 10.2M19.6 13.8L16.8 14.8L17.4 17.7', // six arms, each with a pair of barbs
  rain: 'M6.5 14.5a4.6 4.6 0 0 1-.4-9.2 6.3 6.3 0 0 1 12.2 1.5 3.9 3.9 0 0 1-.6 7.7ZM7.9 17.6l-1.2 3.6M12.4 17.6l-1.2 3.6M16.9 17.6l-1.2 3.6', // a cloud over three slanting drops
  lights: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3Z',
  christmas: 'M12 3 7 10h3l-4 6h4l-3 4h10l-3-4h4l-4-6h3l-5-7ZM12 20v2',
}

/** One round weather button with its icon and label below. When `held` it can't be changed, because Christmas has it
 *  on, or off in the case of rain. */
const Chip = ({ icon, label, on, held, toggle }: { icon: keyof typeof ICONS; label: string; on: boolean; held?: boolean; toggle: () => void }) => (
  <button
    type="button"
    className="landscape-chip"
    aria-pressed={on}
    aria-disabled={held}
    title={held ? (on ? `${label} is part of Christmas` : `${label} is off during Christmas`) : label}
    onClick={held ? undefined : toggle}
  >
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path d={ICONS[icon]} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    <span>{label}</span>
  </button>
)

/** Any theme but the one on show, so a roll always looks different. */
const otherTheme = (theme: ThemeName) => {
  const others = (Object.keys(THEMES) as ThemeName[]).filter((name) => name !== theme)
  return others[Math.floor(Math.random() * others.length)]
}

/** A dice that paints a landscape from a random seed in another theme; it turns while the new one is painted. */
const Dice = ({ theme, painting, change }: Pick<LandscapeChoice, 'theme' | 'painting' | 'change'>) => (
  <button
    type="button"
    className="landscape-icon"
    aria-label="Random landscape and colours"
    title="Random landscape and colours"
    onClick={() => change({ seed: randomSeed(), theme: otherTheme(theme) })}
  >
    <svg className={painting ? 'is-turning' : ''} viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <rect x="3.5" y="3.5" width="17" height="17" rx="3.5" fill="none" stroke="currentColor" strokeWidth="1.7" />
      {DOTS.map(([x, y]) => (
        <circle key={`${x} ${y}`} cx={x} cy={y} r="1.5" fill="currentColor" />
      ))}
    </svg>
  </button>
)

/** The colours to pick from, as round swatches. They sit in the row on a wide screen and in the cog's box on a phone. */
const Colours = ({ theme, change }: Pick<LandscapeChoice, 'theme' | 'change'>) => (
  <div className="landscape-picker__colours" role="group" aria-label="Colours">
    {(Object.keys(THEMES) as ThemeName[]).map((name) => (
      <button key={name} type="button" aria-pressed={name === theme} title={THEMES[name].name} onClick={() => change({ theme: name })}>
        <i style={{ '--a': THEMES[name].page.paper, '--b': THEMES[name].paint.near } as CSSProperties} />
        <span>{THEMES[name].name}</span>
      </button>
    ))}
  </div>
)

/** The box behind the cog: the colours on a phone, the seed, a dice for a random one in other colours, how many birds there are and how fast things move. */
const Panel = ({ seed, theme, weather, lights, christmas, tune, painting, changing, change }: LandscapeChoice) => {
  const [word, setWord] = useState(seed)
  useEffect(() => setWord(seed), [seed])

  /** Paint the typed seed; an empty box goes back to the one on show. */
  const take = (event?: FormEvent) => {
    event?.preventDefault()
    if (word.trim()) change({ seed: word.trim() })
    else setWord(seed)
  }

  return (
    <form id="landscape-panel" className="landscape-panel" aria-label="Landscape settings" aria-busy={changing} onSubmit={take}>
      <span className="landscape-panel__label landscape-panel__colours">Colours</span>
      <Colours theme={theme} change={change} />
      <label htmlFor="landscape-seed">Landscape seed</label>
      <div className="landscape-panel__row">
        <input
          id="landscape-seed"
          value={word}
          onChange={(event) => setWord(event.target.value)}
          onBlur={() => take()}
          autoComplete="off"
          spellCheck={false}
          maxLength={40}
        />
        <Dice theme={theme} painting={painting} change={change} />
      </div>
      <span className="landscape-panel__label" id="landscape-weather">
        Weather
      </span>
      <div className="landscape-panel__weather" role="group" aria-labelledby="landscape-weather">
        <Chip icon="snow" label="Snow" on={weather === 'snow'} held={christmas} toggle={() => change({ weather: weather === 'snow' ? 'none' : 'snow' })} />
        {/* Rain is never part of Christmas, so choosing it there leaves Christmas for rain in one press. */}
        <Chip icon="rain" label="Rain" on={weather === 'rain'} toggle={() => change({ weather: weather === 'rain' ? 'none' : 'rain', christmas: false })} />
        <Chip icon="lights" label="Lights" on={!!lights} held={christmas} toggle={() => change({ lights: lights ? false : 'warm' })} />
        <Chip icon="christmas" label="Christmas" on={!!christmas} toggle={() => change({ christmas: !christmas })} />
      </div>
      {SLIDERS.map(({ key, label, min, max }) => (
        <label key={key} className="landscape-panel__slider">
          <span>{label}</span>
          <input
            type="range"
            min={min}
            max={max}
            step={0.1}
            value={tune[key]}
            onChange={(event) => change({ tune: { ...tune, [key]: Number(event.target.value) } })}
          />
          <output>{Math.round(tune[key] * 100)}%</output>
        </label>
      ))}
      <button type="button" className="text-link" onClick={() => change({ tune: USUAL })}>
        Reset sliders
      </button>
    </form>
  )
}

const LandscapePicker = ({ landscape }: { landscape: LandscapeChoice }) => {
  const { theme, change } = landscape
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const cog = useRef<HTMLButtonElement>(null)

  // While open, pressing anywhere else or Escape closes it.
  useEffect(() => {
    if (!open) return
    const away = (event: PointerEvent) => !box.current?.contains(event.target as Node) && setOpen(false)
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      cog.current?.focus()
    }
    document.addEventListener('pointerdown', away)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', away)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  return (
    <div ref={box} className="landscape-picker">
      <button
        ref={cog}
        type="button"
        className="landscape-icon landscape-picker__cog"
        aria-label="Landscape settings"
        title="Landscape settings"
        aria-expanded={open}
        aria-controls="landscape-panel"
        onClick={() => setOpen(!open)}
      >
        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
          <path d="M10.3 3h3.4l.5 2.6 1.9 1.1 2.5-.9 1.7 2.9-2 1.8v2.2l2 1.8-1.7 2.9-2.5-.9-1.9 1.1-.5 2.6h-3.4l-.5-2.6-1.9-1.1-2.5.9-1.7-2.9 2-1.8v-2.2l-2-1.8 1.7-2.9 2.5.9 1.9-1.1z" />
          <circle cx="12" cy="11.6" r="2.9" />
        </svg>
      </button>
      <Dice theme={theme} painting={landscape.painting} change={change} />
      <Colours theme={theme} change={change} />
      {open ? <Panel {...landscape} /> : null}
    </div>
  )
}

export default LandscapePicker
