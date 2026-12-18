/** The visitor's choice of landscape, remembered between visits. The page takes its colours from it too. */

import { useCallback, useEffect, useLayoutEffect, useState } from 'react'
import type { Look, Spots, Tune } from './landscape'
import { THEMES, themeForNow, type ThemeName } from './themes'

const KEY = 'landscape'
const WORDS =
  'heron slate otter ember willow tide copper moss harbour lantern thistle rain granite swallow juniper cloud fern hollow river cinder'.split(
    ' ',
  )

export const USUAL: Tune = { birds: 1, flight: 1, sail: 4 }
/** No theme until one is picked: until then the colours follow the time of day. */
type Choice = Omit<Look, 'theme'> & { theme?: ThemeName; tune: Tune }
const FIRST: Choice = { seed: 'lantern-55', theme: 'jade', tune: USUAL }

/** A seed nobody has to think up. */
export const randomSeed = () =>
  `${WORDS[Math.floor(Math.random() * WORDS.length)]}-${Math.floor(Math.random() * 90) + 10}`

/** What was chosen last time, or the first landscape. */
function saved(): Choice {
  try {
    const choice = { ...FIRST, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
    return !choice.theme || choice.theme in THEMES ? choice : FIRST
  } catch {
    return FIRST
  }
}

/** The choice, how to change part of it, whether it is still being painted, and where its float and robot are. */
export function useLandscape() {
  const [choice, setChoice] = useState(saved)
  const [now] = useState(themeForNow) // once a visit, so it doesn't change while you're reading
  const theme = choice.theme ?? now
  const [painting, setBusy] = useState(false)
  const [spots, setSpots] = useState<Spots>()
  const setPainting = useCallback((busy: boolean, at?: Spots) => {
    setBusy(busy)
    if (at) setSpots(at)
  }, [])
  const change = useCallback((part: Partial<Choice>) => setChoice((before) => ({ ...before, ...part })), [])

  useEffect(() => localStorage.setItem(KEY, JSON.stringify(choice)), [choice])

  useLayoutEffect(() => {
    const { page, dark } = THEMES[theme]
    const root = document.documentElement
    const first = !root.style.colorScheme // the page opens in its own colours, rather than fading from the stylesheet's
    if (first) root.style.transition = 'none'
    for (const [name, colour] of Object.entries(page)) root.style.setProperty(`--${name === 'onAccent' ? 'on-accent' : name}`, colour)
    root.style.colorScheme = dark ? 'dark' : 'light'
    if (first) {
      void getComputedStyle(root).color // takes the colours in before the fade is back on
      root.style.transition = ''
    }
  }, [theme])

  return { ...choice, theme, change, painting, setPainting, spots }
}

export type LandscapeChoice = ReturnType<typeof useLandscape>
