/** Alzheimer’s staging’s drawing. */

import Box from '@components/ProjectSketches/Box'
import { WIDE } from '@components/ProjectSketches/grid'

/** Alzheimer's staging: made-up biomarkers turning abnormal one after another, and a patient's stage moving along them. */
export const biomarkers = (t: number) => {
  const now = (t * 2 + 92) % WIDE
  return (
    <>
      {[30, 58, 86, 114].flatMap((onset, marker) =>
        Array.from({ length: WIDE / 4 }, (_, i) => {
          const x = i * 4
          const level = 1 / (1 + Math.exp(-(x - onset) / 7))
          return <Box key={`${marker} ${x}`} at={[x, Math.round((66 - level * 52) / 2) * 2, 4, 3]} accent={x <= now} opacity={x <= now ? 1 - marker * 0.17 : 0.22} />
        }),
      )}
      <Box at={[now, 8, 2, 64]} opacity={0.7} />
    </>
  )
}
