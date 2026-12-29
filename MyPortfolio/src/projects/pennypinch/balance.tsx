/** PennyPinch’s drawing. */

import Box from '@components/ProjectSketches/Box'
import { TALL, WIDE } from '@components/ProjectSketches/grid'

/** PennyPinch: the balance so far, then a forecast with its range. The shape is made up. */
export const balance = (t: number) => {
  const now = 20
  return Array.from({ length: WIDE / 4 }, (_, i) => {
    const day = i + Math.floor(t / 2)
    const left = 1 - (day % 15) / 15
    const y = Math.round(58 - left * 34 - Math.sin(day * 2.3) * 3 - Math.sin(day / 9) * 5)
    const spread = Math.round(Math.max(0, i - now) * 0.7)
    const ahead = i > now
    return (
      <g key={i}>
        <Box at={[i * 4, y, 4, TALL - y]} accent={ahead} opacity={0.12} />
        {ahead ? <Box at={[i * 4, y - spread, 4, spread * 2 + 3]} accent opacity={0.22} /> : null}
        <Box at={[i * 4, y, 4, 3]} accent={ahead} opacity={ahead ? 1 : 0.75} />
      </g>
    )
  })
}
