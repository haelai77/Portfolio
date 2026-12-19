/** "How it's made": an info button, and the popup it opens, which walks through how the landscape is painted. The pictures
 *  come from the painter itself (painter/story.js), with the seed and colours now on the page. */

import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { closeOutside } from '@utils/dialog'
import { THEMES, type ThemeName } from './themes'
import type { Look } from './landscape'
import './LandscapeStory.css'

type Step = { picture: string; title: string; text: string[]; part?: string }

/** The steps, from the seed to the moving picture. `part` starts a new group in the list. The last has its own diagram. */
const STEPS: Step[] = [
  {
    part: 'The seed',
    picture: 'whole',
    title: 'Why I made this',
    text: [
      'I want to make a cosy farming game one day, and I wanted to get a handle on procedural generation first. The style comes from Chinese shan shui (mountain and water) paintings, and from {Shan, Shui}* by Lingdong Huang, which generates them as an endless scroll.',
      'There are no image files. The land, the trees, the boat and the birds are all drawn by code in your browser, so you can type any seed and get a new place.',
    ],
  },
  {
    picture: 'seed',
    title: 'Procedural generation from a seed',
    text: [
      'The seed is the text in the “Landscape seed” box. The first job is turning that text into a number, which is called hashing. I use a method called FNV-1a.',
      'It starts from a fixed number. For each letter, it XORs in the letter’s code (“a” is 97), then multiplies by 16,777,619. The people who designed it picked that multiplier because it spreads similar words far apart. Only the last 32 bits are kept, so the number never gets too long.',
    ],
  },
  {
    picture: 'random',
    title: 'Making random numbers',
    text: [
      'The hash is where a counter starts. This method is called Mulberry32. It adds the same big number each time, and because that number is odd, the counter goes through all 4,294,967,296 possible values before it repeats. Past the top, it wraps round to 0.',
      'Counting is predictable, so each count is scrambled: shift the bits, XOR them with the original, multiply, and do it again. Dividing by 4,294,967,296 (2³²) puts it between 0 and 1.',
    ],
  },
  {
    picture: 'plan',
    title: 'What the numbers decide',
    text: [
      'Each random number picks a spot between two limits I set: 0 is the low end and 1 is the high end. The limits are there so every seed looks decent. The sun always gets a gap, for example.',
      'Trees, clouds and birds do the same with their own lists, made by adding a name to the end of the seed before hashing it (“karst” is the land). Nothing is saved, so typing the same seed just builds the same place again.',
    ],
  },
  {
    part: 'The land',
    picture: 'noise',
    title: 'Noise, for natural shapes',
    text: [
      'Plain random numbers look like TV static. Noise fixes that by picking random values at evenly spaced points and blending smoothly between them.',
      'One layer of noise gives soft, boring hills. Adding finer and weaker copies on top gives big shapes with small detail, which is also how a lot of games make their terrain. I use it for rock, clouds, mist and wind.',
    ],
  },
  {
    picture: 'rock',
    title: 'Building a cliff',
    text: [
      'A mountain is one tall block with a few shorter ones in front. Noise cuts ledges and crags into the outline, so the sides climb in steps like the limestone peaks in Guilin.',
      'Then the rock is shaded and the bushes are planted, which are the next two steps.',
    ],
  },
  {
    picture: 'shade',
    title: 'Shading the rock',
    text: [
      'There’s no 3D model. Each block is treated as if it were round, so it’s light facing the sun and gets darker going round.',
      'It’s then darkened at the edges, the waterline and under the trees, where less light gets in. Noise roughens all of it, and adds lumps that are light on the sun’s side and dark on the other. The result is rounded to one of 16 tones, which gives it the pixel art look. Cracks then run down from the top, darkening the rock they cross, and the front pine throws its shadow on the rock below.',
    ],
  },
  {
    picture: 'bushes',
    title: 'Planting the bushes',
    text: [
      'The code tries spots in rows down the rock, each nudged by noise. A bush grows near the top, or where another layer of noise is high, which is why they come in patches. Steep rock gets fewer, and the shade and the waterline get more.',
      'Each bush is a ragged circle in four flat tones, light towards the sun and dark underneath. They’re painted from the top down, so each overlaps the one behind, then the rock just below is darkened so they don’t look stuck on.',
    ],
  },
  {
    picture: 'falls',
    title: 'Adding a waterfall',
    text: [
      'In the first view, a tall cliff has an 80% chance of a waterfall. The code measures how far water would drop in each column before a nearer block hides it, then picks a long drop on the side facing the sun, because trees tend to cover the other.',
      'The water widens on the way down. Noise moves it sideways at the ledges and splits it into strands, and the rock beside it is darkened so it looks wet. The movement is a loop of eight pictures, with light and dark streaks sliding down.',
    ],
  },
  {
    picture: 'climbers',
    title: 'Adding the climbers',
    text: [
      'The code looks for a tall line of mostly bare rock, away from the waterfall, and puts two robots on it. Each is drawn on a grid of 10 by 13 pixels. The climb is a list of timed moves: reach, clip, rest, one fall on longer routes, then lower off, take the clips back and start again.',
      'The rope is a small physics simulation. Each length between two bolts is a chain of 11 points that fall under gravity, and neighbouring points are pulled back together if they drift too far apart. It can pull but not push, so slack droops and a fall pulls it tight.',
    ],
  },
  {
    picture: 'tree',
    title: 'Drawing a pine',
    text: [
      'The trunk is a few points joined by a smooth curve (a Catmull-Rom spline), thick at the roots and thin at the top. The clumps of needles are placed next, then a branch is grown from the trunk out to each one.',
      'Bark is painted in small patches. Each gets a tone from which way it faces, with noise stretched along the trunk for the cracks. Needles are sprays of six short lines, lighter near the top of a clump. Half the clumps go behind the trunk.',
    ],
  },
  {
    picture: 'pixels',
    title: 'Shrinking it to pixels',
    text: [
      'Thin branches drawn straight onto big pixels looked terrible, so each tree is drawn up to four times too big and shrunk. Normal shrinking would blend bark and needles into mud.',
      'So the big drawing isn’t in real colours. Red holds how light each bit is, and green says whether it’s bark. Each square counts up both, and whichever fills more of it becomes the pixel. The real colours go on afterwards.',
    ],
  },
  {
    picture: 'roots',
    title: 'Rooting it in the rock',
    text: [
      'The roots are separate curves that start at the foot of the trunk and follow the rock below. Each one is shaded as a lit cylinder, using the same sun as the trunk. A pixel’s tone comes from how far round the root it is from the side facing that sun, which gives a narrow highlight set in from the lit edge, a lit band, a mid band, a dark core and a slightly lighter reflected edge where the root isn’t lying on the rock.',
      'Where a root meets the rock, it casts a short shadow away from the sun. Apart from that shadow, the rock is only darkened in the tight gaps between roots.',
    ],
  },
  {
    part: 'The birds',
    picture: 'birds',
    title: 'The flocking algorithm',
    text: [
      'It’s based on “boids” by Craig Reynolds, from 1987. Each bird follows three rules: keep apart, match direction and stay together. There’s no leader, and no code that draws a flock shape.',
      'Each one watches its seven nearest neighbours, which is roughly what researchers found starlings do. I made them fly like swifts: they can’t see behind them, and they have to bank to turn.',
    ],
  },
  {
    picture: 'depth',
    title: 'Flying behind and in front',
    text: [
      'The flock moves in 3D, so every bird has a depth, and far ones are drawn smaller. They all chase an invisible target that slowly swings from close up to far away and back.',
      'Depth is split into three bands: behind the hills, behind the cliffs and in front of them. The picture is painted from back to front, so each band is drawn just before the land that should hide it. A bird only changes band over open sky, or it would pop out through the middle of a cliff.',
    ],
  },
  {
    picture: 'perch',
    title: 'Landing in the trees',
    text: [
      'Every 40 to 50 seconds, up to a fifth of the flock has a rest. To find places to sit, the code goes down every third column of the picture until it hits something. If that’s leaves, and nothing nearer covers it, a bird can sit there.',
      'The front pine and the cliffs get picked first, and the distant hills every third time. A chosen bird moves to that tree’s depth, waits for open sky, then glides from its place in the flock to its perch.',
    ],
  },
  {
    part: 'Putting it together',
    picture: 'layers',
    title: 'Layers for depth',
    text: [
      'The land is in five layers. Near ones move faster than far ones as the boat sails. That difference is called parallax, and it’s what makes a flat picture look deep.',
      'The front rocks go past about twenty times faster than the far hills. Each layer moves by fractions of a pixel, so even the slow ones glide instead of jumping.',
    ],
  },
  {
    picture: 'water',
    title: 'Water, reflections and shimmer',
    text: [
      'The reflection is the land drawn upside down. Each row of it is then pushed left or right by two sine waves, and rows nearer to you move more.',
      'The glints come from four made-up waves. Wherever they tilt the right way to bounce the sun at you, that spot lights up. Noise makes some patches rougher than others, so the sparkle comes and goes in gusts.',
    ],
  },
  {
    picture: 'colour',
    title: 'Materials first, colours later',
    text: [
      'The land isn’t stored as colours. Each pixel stores a material, such as rock, leaf or bark, and how light it is.',
      'A theme is a set of colours to look those up in, like a palette swap in an old console game. Far layers get mixed towards the colour of the haze, which makes them look distant. Changing theme only redoes the lookup, so it’s much faster than painting the land again.',
    ],
  },
  {
    picture: 'ink',
    title: 'Painting it in',
    text: [
      'When the page loads, the picture soaks in like ink on wet paper. Every pixel is given a time to appear: the sun first, then the water, then the sky and fog rolling out from the sun, then the hills from far to near.',
      'A pixel starts as a pale wash and reaches full strength a moment later. Noise shifts the times slightly, which gives the ragged edge. I copied how ink diffuses through wet paper, but only the look of it. Simulating real ink would be far too slow.',
    ],
  },
  {
    picture: 'workers',
    title: 'Keeping the page fast',
    text: [
      'Painting land takes a second or more, which would freeze the page. So it happens in web workers, which are background threads: four paint the land and one draws the frames.',
      'Once the first view is done, the four keep painting new land ahead of the boat, so you can keep sailing. A game could use the same trick, and the same seeds and noise, to build its map as you walk.',
    ],
  },
]

/** Who does the work: the page, the thread that draws, and the four that paint land. */
const WorkersDiagram = () => (
  <svg className="story__picture story__diagram" viewBox="0 0 640 360" role="img" aria-label="The page sends a seed and theme to the painter, which draws every frame. Four makers paint the land and hand it to the painter.">
    <path d="M190 180h48M410 180h30m0-120v240M440 60h20M440 140h20M440 220h20M440 300h20" />
    <path d="m230 173 8 7-8 7M418 173l-8 7 8 7" />
    {[
      [30, 140, 160, 80, 'This page', 'Seed and theme'],
      [240, 120, 170, 120, 'Painter', 'Draws every frame'],
      [460, 30, 150, 60, 'Maker 1', 'Near hills'],
      [460, 110, 150, 60, 'Maker 2', 'Tall cliffs'],
      [460, 190, 150, 60, 'Maker 3', 'Right-hand pine'],
      [460, 270, 150, 60, 'Maker 4', 'Boat, far hills'],
    ].map(([x, y, w, h, name, note]) => (
      <g key={name}>
        <rect x={x} y={y} width={w} height={h} rx="8" />
        <text x={+x + +w / 2} y={+y + +h / 2 - 4}>{name}</text>
        <text x={+x + +w / 2} y={+y + +h / 2 + 17} className="story__note">{note}</text>
      </g>
    ))}
  </svg>
)

/** The moving picture for a step, painted in a worker of its own that ends with the popup. */
const StoryPicture = ({ step, look }: { step: string; look: Look }) => {
  const host = useRef<HTMLDivElement>(null)
  const worker = useRef<Worker | null>(null)
  const [ready, setReady] = useState('')
  const { seed, theme } = look

  useEffect(() => {
    const canvas = document.createElement('canvas')
    host.current?.append(canvas)
    const painter = new Worker(new URL('./painter/story.js', import.meta.url), { type: 'module' })
    const screen = canvas.transferControlToOffscreen()
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    painter.postMessage({ canvas: screen, still }, [screen])
    painter.onmessage = ({ data }) => setReady(data)
    worker.current = painter
    return () => {
      painter.terminate()
      canvas.remove()
    }
  }, [])

  useEffect(() => {
    const colours = (name: ThemeName) => ({ ...THEMES[name].paint, ...THEMES[name].page, name: THEMES[name].name, dark: THEMES[name].dark })
    const others = (Object.keys(THEMES) as ThemeName[]).filter((name) => name !== theme)
    worker.current?.postMessage({ step, seed, colours: colours(theme), themes: others.map(colours) })
  }, [step, seed, theme])

  return <div ref={host} className="story__picture" data-ready={ready === step} aria-hidden="true" />
}

/** The steps in their groups, each with its place in the whole list. */
const PARTS = STEPS.reduce<{ name: string; steps: { title: string; i: number }[] }[]>((parts, { part, title }, i) => {
  if (part) parts.push({ name: part, steps: [] })
  parts.at(-1)?.steps.push({ title, i })
  return parts
}, [])

/** A step's number as shown: the introduction is 00. */
const numbered = (i: number) => String(i).padStart(2, '0')

/** The button and its popup. Arrow keys move between steps. */
const LandscapeStory = ({ look }: { look: Look }) => {
  const dialog = useRef<HTMLDialogElement>(null)
  const next = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const [at, setAt] = useState(0)
  const { picture, title, text } = STEPS[at]
  const last = at === STEPS.length - 1

  useEffect(() => {
    if (!open) return
    dialog.current?.showModal()
    next.current?.focus()
  }, [open])

  useEffect(() => {
    dialog.current?.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' })
  }, [at])

  /** Go to a step, if there is one. */
  const go = (to: number) => setAt(Math.min(STEPS.length - 1, Math.max(0, to)))
  const onKeyDown = ({ key }: KeyboardEvent) => {
    if (key === 'ArrowRight') go(at + 1)
    if (key === 'ArrowLeft') go(at - 1)
  }

  return (
    <>
      <button type="button" className="story-open" onClick={() => { setAt(0); setOpen(true) }}>
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 11v6M12 7.200v.1" />
        </svg>
        How it's made
      </button>
      {open ? (
        <dialog ref={dialog} className="dialog story" aria-labelledby="story-title" onClose={() => setOpen(false)} onClick={closeOutside} onKeyDown={onKeyDown}>
          <nav className="story__index" aria-label="Pages">
            <p className="story__name">How this picture is made</p>
            {PARTS.map(({ name, steps }) => (
              <section key={name} aria-label={name}>
                <h3>{name}</h3>
                <ol>
                  {steps.map(({ title, i }) => (
                    <li key={title}>
                      <button type="button" aria-current={i === at ? 'step' : undefined} onClick={() => go(i)}>
                        <span className="story__number">{numbered(i)}</span>
                        {title}
                      </button>
                    </li>
                  ))}
                </ol>
              </section>
            ))}
          </nav>
          <div className="story__page">
            <header className="story__head">
              <h2 id="story-title" className="story__title" aria-live="polite">{title}</h2>
              <button type="button" className="story__close" onClick={() => dialog.current?.close()} aria-label="Close">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </header>
            {picture === 'workers' ? <WorkersDiagram /> : <StoryPicture step={picture} look={look} />}
            <div aria-live="polite" className="story__words">
              {text.map((part) => <p key={part}>{part}</p>)}
            </div>
            <footer className="story__foot">
              <button type="button" className="btn btn--ghost" onClick={() => go(at - 1)} disabled={at === 0}>Back</button>
              <span className="story__count">{numbered(at)} of {STEPS.length - 1}</span>
              <select className="story__jump" aria-label="Go to page" value={at} onChange={(e) => go(+e.target.value)} onKeyDown={(e) => e.stopPropagation()}>
                {PARTS.map(({ name, steps }) => (
                  <optgroup key={name} label={name}>
                    {steps.map(({ title, i }) => <option key={title} value={i}>{numbered(i)} {title}</option>)}
                  </optgroup>
                ))}
              </select>
              <button type="button" className="btn btn--primary" ref={next} onClick={() => (last ? dialog.current?.close() : go(at + 1))}>
                {last ? 'Done' : 'Next'}
              </button>
            </footer>
          </div>
        </dialog>
      ) : null}
    </>
  )
}

export default LandscapeStory
