/** The catch card: the fish swimming in its pool, where it lives, what's worth knowing about it, and the log of others. */

import { useEffect, useRef } from 'react'
import { closeOutside } from '@utils/dialog'
import { THEMES, type ThemeName } from '../Landscape/themes'
import { noise } from '../Landscape/painter/random.js'
import { biggest, type Catches } from './catches'
import { mix, painter, rgb, TALL, WIDE, type Fish } from './fish'
import { SPECIES } from './species'
import { chart, MAP } from './world'
import './CatchCard.css'

const FRAME_SECONDS = 1 / 15 // for the water, the fins and the map; the body bends on every frame
const SCALE = 4 // screen pixels to one of the fish's
const BARS = [5, 10, 20, 50, 100] // lengths in cm for the scale

const ripple = noise('pool')
const metres = (cm: number) => (cm < 100 ? `${cm} cm` : `${(cm / 100).toFixed(1)} m`)
const css = (c: number[]) => `rgb(${c.map(Math.round).join(' ')})`

/** The water: four flat colours of the theme, whose edges drift in long dabs. */
function pool(theme: ThemeName, time: number, out: Uint8ClampedArray) {
  const { page, paint, dark } = THEMES[theme]
  const tones = [0.2, 0.32, 0.44, 0.56].map((t) => mix(rgb(page.paper), rgb(dark ? paint.near2 : paint.far2), dark ? 1.1 - t : t))
  for (let y = 0; y < TALL; y++)
    for (let x = 0; x < WIDE; x++) {
      const drift = ripple.n(x * 0.05 + time * 0.15, y * 0.55, time * 0.1) - 0.5
      const band = Math.floor((y / TALL) * tones.length + drift * 0.9)
      out.set([...tones[Math.min(tones.length - 1, Math.max(0, band))], 255], (y * WIDE + x) * 4)
    }
}

const portraits = new Map<string, ImageData>() // the ones drawn so far, by fish and seed

/** One fish, standing still, for the log. A new one is drawn after the `turn` before it, so a long log doesn't hold up the card. */
const Portrait = ({ fish, turn }: { fish: Fish; turn: number }) => {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const key = `${fish.name}/${fish.seed}`
    const show = () => {
      const frame = portraits.get(key) ?? new ImageData(WIDE, TALL)
      if (!portraits.has(key)) painter(fish).paint(0.4, frame.data)
      portraits.set(key, frame)
      canvas.current?.getContext('2d')?.putImageData(frame, 0, 0)
    }
    if (portraits.has(key)) return show()
    const wait = setTimeout(show, turn * 50)
    return () => clearTimeout(wait)
  }, [fish, turn])
  return <canvas ref={canvas} width={WIDE} height={TALL} aria-hidden="true" />
}

type Props = {
  fish: Fish
  fresh: boolean
  theme: ThemeName
  catches: Catches
  onPick: (fish: Fish) => void
  onClose: () => void
}

const CatchCard = ({ fish, fresh, theme, catches, onPick, onClose }: Props) => {
  const dialog = useRef<HTMLDialogElement>(null)
  const done = useRef<HTMLButtonElement>(null)
  const water = useRef<HTMLCanvasElement>(null)
  const map = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    dialog.current?.showModal()
    done.current?.focus({ preventScroll: true }) // rather than the first link
  }, [])

  useEffect(() => {
    const [w, m] = [water.current?.getContext('2d'), map.current?.getContext('2d')]
    if (!w || !m) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const { page, paint } = THEMES[theme]
    const land = mix(rgb(page.paper), rgb(page.text), 0.34)
    const colours = { land: css(land), shore: css(mix(land, rgb(page.text), 0.25)), accent: page.accent, text: page.text }
    const { paint: draw, bend } = painter(fish)
    const scale = ruler(fish)
    const [back, front] = [new ImageData(WIDE, TALL), new ImageData(WIDE, TALL)]
    const [surface, swimmer] = [new OffscreenCanvas(WIDE, TALL), new OffscreenCanvas(WIDE, TALL)]
    w.imageSmoothingEnabled = false
    const ink = THEMES[theme].dark ? page.text : paint.ink
    let last = -1
    let id = 0
    const tick = (ms: number) => {
      if (!still) id = requestAnimationFrame(tick)
      const time = ms / 1000
      if (time - last >= FRAME_SECONDS) {
        last = time
        pool(theme, time, back.data)
        draw(time, front.data)
        surface.getContext('2d')?.putImageData(back, 0, 0)
        swimmer.getContext('2d')?.putImageData(front, 0, 0)
        chart(m, fish, colours, still ? 0.4 : time)
      }
      w.drawImage(surface, 0, 0, WIDE * SCALE, TALL * SCALE)
      const columns = bend(time).map(([x, up]) => [Math.round(x * SCALE), Math.round(up * SCALE)])
      for (let x = 0; x < WIDE; x++) {
        const [[from, up], [to]] = [columns[x], columns[x + 1]]
        w.drawImage(swimmer, x, 0, 1, TALL, from, -up, to - from, TALL * SCALE)
      }
      w.fillStyle = ink
      w.fillRect(5 * SCALE, (TALL - 6) * SCALE, Math.round(scale.wide * SCALE), SCALE) // to show how big it really is
    }
    tick(performance.now())
    return () => cancelAnimationFrame(id)
  }, [fish, theme])

  /** Show another catch, from the top of the card. */
  const pick = (best: Fish) => {
    dialog.current?.scrollTo({ top: 0 })
    onPick(best)
  }
  const log = biggest(catches).filter((best) => best !== undefined)

  return (
    <dialog ref={dialog} className="dialog catch" aria-labelledby="catch-name" onClose={onClose} onClick={closeOutside}>
      <div className="catch__pool">
        <canvas ref={water} width={WIDE * SCALE} height={TALL * SCALE} role="img" aria-label={`A ${fish.name.toLowerCase()}, swimming`} />
        <span>{metres(ruler(fish).cm)}</span>
      </div>
      <div className="catch__words">
        <div>
          <h2 id="catch-name">{fish.name}</h2>
          <p className="catch__latin">{fish.latin}</p>
        </div>
        <p className="catch__size">
          <b>{metres(fish.size)}</b>
          grows to {metres(fish.most)}
        </p>
        <p className="catch__about">
          {fish.about}{' '}
          <a className="link" href={fish.source} target="_blank" rel="noreferrer">FishBase</a>
        </p>
        <figure>
          <canvas ref={map} width={MAP.wide} height={MAP.tall} role="img" aria-label={`World map showing ${fish.place}`} />
          <figcaption>
            {fish.place}
            <span>{fish.status}</span>
          </figcaption>
        </figure>
        <p className="catch__count">{log.length} of {SPECIES.length} found</p>
        <button ref={done} type="button" className="btn btn--primary" onClick={() => dialog.current?.close()}>
          {fresh ? 'Put it back' : 'Close'}
        </button>
        <div className="catch__log">
          {log.map((best, i) => (
            <button key={best.name} type="button" title={best.name} aria-label={`${best.name}, your biggest`} aria-pressed={best.name === fish.name} onClick={() => pick(best)}>
              <Portrait fish={best} turn={i} />
            </button>
          ))}
        </div>
      </div>
    </dialog>
  )
}

/** The scale in the corner: the longest round length that fits a third of the picture, and how wide that is. */
function ruler({ long, reach, size }: Fish) {
  const pixels = (long * reach) / size
  const cm = Math.max(...BARS.filter((c) => c === BARS[0] || c * pixels < WIDE / 3))
  return { cm, wide: cm * pixels }
}

export default CatchCard
