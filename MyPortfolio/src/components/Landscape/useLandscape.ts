/** The visitor's choice of landscape, remembered between visits. The page takes its colours from it too. */

import { useCallback, useEffect, useLayoutEffect, useState } from 'react'
import type { Float, Look, Tune } from './landscape'
import { THEMES, themeForNow, type ThemeName } from './themes'

const KEY = 'landscape'
const WORDS =
  'heron slate otter ember willow tide copper moss harbour lantern thistle rain granite swallow juniper cloud fern hollow river cinder'.split(
    ' ',
  )

export const USUAL: Tune = { birds: 1, flight: 1, sail: 1 }
/** No theme until one is picked: until then the colours follow the time of day. */
type Choice = Omit<Look, 'theme'> & { theme?: ThemeName; tune: Tune }
const FIRST: Choice = { seed: 'leo', tune: USUAL }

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

/** The choice, how to change part of it, whether it is still being painted, and where its fishing float is. */
export function useLandscape() {
  const [choice, setChoice] = useState(saved)
  const [now] = useState(themeForNow) // once a visit, so it doesn't change while you're reading
  const theme = choice.theme ?? now
  const [painting, setBusy] = useState(false)
  const [float, setFloat] = useState<Float>()
  const setPainting = useCallback((busy: boolean, at?: Float) => {
    setBusy(busy)
    if (at) setFloat(at)
  }, [])
  const change = useCallback((part: Partial<Choice>) => setChoice((before) => ({ ...before, ...part })), [])

  useEffect(() => localStorage.setItem(KEY, JSON.stringify(choice)), [choice])

  useLayoutEffect(() => {
    const { page, dark } = THEMES[theme]
    const root = document.documentElement
    for (const [name, colour] of Object.entries(page)) root.style.setProperty(`--${name === 'onAccent' ? 'on-accent' : name}`, colour)
    root.style.colorScheme = dark ? 'dark' : 'light'
  }, [theme])

  return { ...choice, theme, change, painting, setPainting, float }
}

export type LandscapeChoice = ReturnType<typeof useLandscape>
