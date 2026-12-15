/** The background swarm's settings and their defaults: shared by the app, which owns the state,
 *  and the Settings page, which edits it. Kept out of SwarmLab.tsx so that file only exports
 *  components (React fast refresh needs that). */

export type SwarmParams = {
  density: number
  opacity: number
  speed: number
  separation: number
  cohesion: number
  alignment: number
  perception: number
  jitter: number
}

export const DEFAULT_SWARM: SwarmParams = {
  density: 4,
  opacity: 0.38,
  speed: 0.4,
  separation: 0.5,
  cohesion: 0.0003,
  alignment: 0.03,
  perception: 80,
  jitter: 0.001,
}
