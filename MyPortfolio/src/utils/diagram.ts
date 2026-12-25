/** What an architecture diagram is made of. Positions are in the diagram's own units. */

type Point = [number, number]

/** Who runs a group of parts. */
export type Zone = { name: string; logo?: string; at: [x: number, y: number, w: number, h: number] }
/** `icon` is a logo in assets/techIcons, or one of the drawn ones in PartIcon. A `step` number takes its place in the diagram. */
export type Part = { step?: number; name: string; note: string; icon: string; at: [x: number, y: number, w: number, h?: number] }
export type Link = { along: Point[]; bothWays?: boolean }
/** Words beside the links they describe: where they end or are centred. */
export type Label = { text: string; at: Point; anchor: 'middle' | 'end'; links: string[] }
export type Plan = { size: [w: number, h: number]; zones: Zone[]; parts: Record<string, Part>; links: Record<string, Link>; labels: Label[] }
