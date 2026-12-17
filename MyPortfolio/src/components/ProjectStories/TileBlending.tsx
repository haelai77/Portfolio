/** How the crack model's tiles are combined: where they overlap, and the weight of each across an overlap. */

import './TileBlending.css'

const TILE = 512
const OVERLAP = 128
const STRIDE = TILE - OVERLAP

const COLUMNS = [0, 1, 2]
const ROWS = [0, 1]

/** Tile pixels to drawing units in the layout, and in the weights. */
const small = (px: number) => px / 4
const across = (px: number) => 24 + px / 3
const up = (weight: number) => 150 - weight * 110

/** A tile's weight at a pixel along one side: 1 in the middle, with a raised cosine over each overlap. */
const weight = (px: number) => {
  const edge = Math.min(px + 1, TILE - px, OVERLAP + 1)
  return 0.5 - 0.5 * Math.cos((Math.PI * edge) / (OVERLAP + 1))
}

/** The line of a tile's weights, for a tile that starts at `start`. */
const curve = (start: number) =>
  `M${Array.from({ length: TILE / 8 + 1 }, (_, i) => Math.min(i * 8, TILE - 1))
    .map((px) => `${across(start + px).toFixed(1)} ${up(weight(px)).toFixed(1)}`)
    .join('L')}`

const TileBlending = () => (
  <div className="tiles story__figure">
    <figure>
      <svg
        viewBox="0 0 440 236"
        role="img"
        aria-label="Two rows of three overlapping tiles. Pixels are covered by one, two or four tiles. The top 384 rows are finished once the first row of tiles has run, and the 128 below are held for the next row."
      >
        {ROWS.flatMap((row) =>
          COLUMNS.map((column) => (
            <rect
              key={`${row}${column}`}
              className={row ? 'tiles__next' : 'tiles__done'}
              x={1 + column * small(STRIDE)}
              y={1 + row * small(STRIDE)}
              width={small(TILE)}
              height={small(TILE)}
            />
          )),
        )}
        {[[49, 53, 1], [113, 53, 2], [113, 117, 4]].map(([x, y, count]) => (
          <text key={count} className="tiles__count" x={x} y={y}>{count}</text>
        ))}
        <path className="tiles__line" d="M332 3h6v92h-6M332 99h6v28h-6" />
        <text x="348" y="46">384 rows</text>
        <text x="348" y="64" className="tiles__note">finished</text>
        <text x="348" y="110">128 rows</text>
        <text x="348" y="128" className="tiles__note">still needed</text>
      </svg>
      <figcaption>
        Layout of the tiles. The numbers are how many tiles cover that area. When the first row of tiles (solid outline) is done, only
        its overlap with the next row is still needed.
      </figcaption>
    </figure>

    <figure>
      <svg
        viewBox="0 0 348 190"
        role="img"
        aria-label="The weights of two neighbouring tiles. Across the 128 pixel overlap, one falls from 1 to 0 as the other rises from 0 to 1, so they always add up to 1."
      >
        <rect className="tiles__shared" x={across(STRIDE)} y={up(1)} width={OVERLAP / 3} height="110" />
        <path className="tiles__line" d={`M${across(0)} ${up(0)}H${across(STRIDE + TILE)}`} />
        <path className="tiles__a" d={curve(0)} />
        <path className="tiles__b" d={curve(STRIDE)} />
        <text x="16" y={up(1) + 5} className="tiles__end">1</text>
        <text x="16" y={up(0) + 5} className="tiles__end">0</text>
        <text x={across(STRIDE / 2 + 32)} y="28" className="tiles__middle">Tile A</text>
        <text x={across(STRIDE + TILE / 2 + 32)} y="28" className="tiles__middle">Tile B</text>
        <text x={across(STRIDE + OVERLAP / 2)} y="174" className="tiles__middle">128 px overlap</text>
      </svg>
      <figcaption>Weight of each tile along one row of pixels. In the overlap, the two weights always add up to 1.</figcaption>
    </figure>
  </div>
)

export default TileBlending
