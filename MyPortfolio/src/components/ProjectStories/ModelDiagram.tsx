/** The crack model's architecture, with what each layer sees for one real tile: shrinking down the left, growing back up the
 *  right. Similar colours mean similar features. The pictures and sizes are the model's own. */

import decoder1 from '../../assets/crack-segmentation/decoder-1.webp'
import decoder2 from '../../assets/crack-segmentation/decoder-2.webp'
import decoder3 from '../../assets/crack-segmentation/decoder-3.webp'
import detail1 from '../../assets/crack-segmentation/detail-1.webp'
import detail2 from '../../assets/crack-segmentation/detail-2.webp'
import detail3 from '../../assets/crack-segmentation/detail-3.webp'
import dino from '../../assets/crack-segmentation/dino.webp'
import marked from '../../assets/crack-segmentation/marked.webp'
import tile from '../../assets/crack-segmentation/tile.webp'

/** Each picture, its middle and size, and what is written under it. */
const LAYERS = [
  { src: tile, at: [64, 98, 116], note: '512 × 512' },
  { src: detail1, at: [290, 98, 116], note: '512 px, 32 channels', trained: true },
  { src: detail2, at: [290, 266, 92], note: '256 px, 64 channels', trained: true },
  { src: detail3, at: [290, 412, 72], note: '128 px, 96 channels', trained: true },
  { src: decoder1, at: [572, 412, 72], note: '128 px, 128 channels', trained: true },
  { src: decoder2, at: [572, 266, 92], note: '256 px, 64 channels', trained: true },
  { src: decoder3, at: [572, 98, 116], note: '512 px, 32 channels', trained: true },
  { src: marked, at: [814, 98, 116], note: 'Crack red, pore blue' },
  { src: dino, at: [814, 394, 108], note: '37 × 37 patches' },
]

const LINKS = ['M128 98H226', 'M636 98H750', 'M290 186V214', 'M290 342V370', 'M572 370V342', 'M572 214V186', 'M754 412H614', 'M64 186V508H814V474']
const SKIPS = ['M354 98H508', 'M342 266H520', 'M332 412H530']

/** What happens along the lines. */
const STEPS: { at: [x: number, y: number]; start?: boolean; text: string }[] = [
  { at: [431, 88], text: 'Skip connection' },
  { at: [693, 88], text: '1 × 1 conv' },
  { at: [693, 116], text: '4 classes' },
  { at: [304, 205], start: true, text: '3 × 3 conv, halve' },
  { at: [304, 361], start: true, text: '3 × 3 conv, halve' },
  { at: [586, 205], start: true, text: 'Double, 3 × 3 conv' },
  { at: [586, 361], start: true, text: 'Double, 3 × 3 conv' },
  { at: [684, 402], text: 'Project, upsample' },
  { at: [431, 500], text: 'The same tile, padded to 518 px' },
]

const ModelDiagram = () => (
  <svg
    className="net"
    viewBox="0 0 880 520"
    role="img"
    aria-label="Diagram: a tile goes two ways. The detail branch shrinks it in three steps, from 512 to 128 pixels. DINOv2, which is frozen, turns it into a 37 by 37 grid of features. The decoder joins the two at 128 pixels and doubles back up to 512, adding the detail branch's output at each size, and labels every pixel."
  >
    <defs>
      <marker id="net-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto">
        <path d="M1 1L9 5L1 9z" />
      </marker>
    </defs>

    {SKIPS.map((d) => <path key={d} className="net__copied" d={d} />)}
    {LINKS.map((d) => <path key={d} className="net__link" d={d} />)}
    {LAYERS.map(({ src, at: [x, y, size], note, trained }) => (
      <g key={src}>
        <image href={src} x={x - size / 2} y={y - size / 2} width={size} height={size} />
        <rect className="net__edge" data-trained={trained} x={x - size / 2} y={y - size / 2} width={size} height={size} />
        <text className="net__note" x={x} y={y + size / 2 + 18}>{note}</text>
      </g>
    ))}
    {STEPS.map(({ at: [x, y], start, text }) => (
      <text key={`${x} ${y}`} className={`net__note ${start ? 'net__start' : ''}`} x={x} y={y}>{text}</text>
    ))}
    <text x="64" y="26">Input tile</text>
    <text x="290" y="26">Detail branch</text>
    <text x="572" y="26">Decoder</text>
    <text x="814" y="26">Output</text>
    <text x="814" y="328">DINOv2, frozen</text>
  </svg>
)

export default ModelDiagram
