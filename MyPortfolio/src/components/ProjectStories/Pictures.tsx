/** Pictures to compare, side by side. */

type Picture = { src: string; alt: string; name: string; note?: string }

type Props = { pictures: Picture[]; lazy?: boolean; size?: [wide: number, tall: number] }

const Pictures = ({ pictures, lazy, size: [width, height] = [800, 800] }: Props) => (
  <div className="pictures" style={{ gridTemplateColumns: `repeat(${pictures.length}, 1fr)` }}>
    {pictures.map(({ src, alt, name, note }) => (
      <figure key={name}>
        <img src={src} alt={alt} width={width} height={height} loading={lazy ? 'lazy' : undefined} />
        <figcaption>
          <strong>{name}</strong>
          {note ? <span>{note}</span> : null}
        </figcaption>
      </figure>
    ))}
  </div>
)

export default Pictures
