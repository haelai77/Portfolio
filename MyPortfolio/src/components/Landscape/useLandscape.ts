/** The visitor's choice of landscape, remembered between visits. The page takes its colours from it too. */

import { useCallback, useEffect, useLayoutEffect, useState } from 'react'
import { whenTurning, type Lights, type Look, type Spots, type Tune, type Weather } from './landscape'
import { THEMES, themeForNow, type ThemeName } from './themes'

const KEY = 'landscape'
const WORDS =
  'heron slate otter ember willow tide copper moss harbour lantern thistle rain granite swallow juniper cloud fern hollow river cinder'.split(
    ' ',
  )

export const USUAL: Tune = { birds: 1, flight: 1, sail: 4 }
/** No theme until one is picked: until then the colours follow the time of day, and a picked one lasts only for the
 *  visit, so the next visit follows the clock again. Likewise weather and lights follow the
 *  season until they are switched on or off; 'none' is weather switched off and false is lights switched off. */
type Choice = Omit<Look, 'theme' | 'weather' | 'lights'> & {
  theme?: ThemeName
  weather?: Weather | 'none'
  lights?: Lights | false
  /** Christmas: snow and coloured lights whatever the other two say, which come back when it is turned off. */
  christmas?: boolean
  tune: Tune
}
const FIRST: Choice = { seed: 'lantern-55', tune: USUAL }

/** What the season brings by itself: Christmas, with its snow and coloured lights, from 1 December to 6 January, and
 *  snow through the (northern) winter, from the solstice on 21 December to the equinox on 20 March. */
export function seasonNow(day = new Date()): { weather?: Weather; christmas: boolean } {
  const [month, date] = [day.getMonth() + 1, day.getDate()]
  const christmas = month === 12 || (month === 1 && date <= 6)
  const snow = (month === 12 && date >= 21) || month === 1 || month === 2 || (month === 3 && date <= 20)
  return { weather: snow ? 'snow' : undefined, christmas }
}

/** A seed nobody has to think up. */
export const randomSeed = () =>
  `${WORDS[Math.floor(Math.random() * WORDS.length)]}-${Math.floor(Math.random() * 90) + 10}`

/** What was chosen last time, or the first landscape. */
function saved(): Choice {
  try {
    const choice = { ...FIRST, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
    if (!['snow', 'rain', 'none'].includes(choice.weather)) delete choice.weather // weather this version doesn't know is left out
    if (choice.lights === true || choice.lights === 'christmas') choice.lights = 'warm' // coloured ones are Christmas's now
    if (![false, 'warm'].includes(choice.lights)) delete choice.lights
    if (typeof choice.christmas !== 'boolean') delete choice.christmas // false is Christmas switched off in its season
    delete choice.theme // earlier versions kept the theme between visits
    return choice
  } catch {
    return FIRST
  }
}

/** The choice, how to change part of it, whether it is still being painted, and where its float and robot are. */
export function useLandscape() {
  const [choice, setChoice] = useState(saved)
  const [now] = useState(themeForNow) // once a visit, so it doesn't change while you're reading
  const theme = choice.theme ?? now
  const [season] = useState(() => seasonNow())
  const christmas = choice.christmas ?? season.christmas
  const weather = christmas ? 'snow' : choice.weather === 'none' ? undefined : (choice.weather ?? season.weather)
  const lights = christmas ? 'christmas' : choice.lights || undefined
  const [painting, setBusy] = useState(false)
  const [spots, setSpots] = useState<Spots>()
  const [changing, setChanging] = useState(false) // from a new picture being asked for until it has spread right over the old one
  const setPainting = useCallback((busy: boolean, at?: Spots, settled?: boolean) => {
    setBusy(busy)
    if (busy || settled) setChanging(busy)
    if (at) setSpots(at)
  }, [])
  const change = useCallback((part: Partial<Choice>) => setChoice((before) => ({ ...before, ...part })), [])

  useEffect(() => localStorage.setItem(KEY, JSON.stringify({ ...choice, theme: undefined })), [choice])

  useLayoutEffect(() => {
    const { page, dark } = THEMES[theme]
    const root = document.documentElement
    const wear = () => {
      for (const [name, colour] of Object.entries(page)) root.style.setProperty(`--${name === 'onAccent' ? 'on-accent' : name}`, colour)
      root.style.colorScheme = dark ? 'dark' : 'light'
    }
    if (root.style.colorScheme) {
      let wanted = true
      void whenTurning().then(() => wanted && wear())
      return () => void (wanted = false)
    }
    root.style.transition = 'none' // the page opens in its own colours, rather than fading from the stylesheet's
    wear()
    void getComputedStyle(root).color // takes the colours in before the fade is back on
    root.style.transition = ''
  }, [theme])

  return { ...choice, theme, weather, lights, christmas, change, painting, changing, setPainting, spots }
}

export type LandscapeChoice = ReturnType<typeof useLandscape>
