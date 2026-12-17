/** A picture of the real thing running, with a line about it. */

type Props = { src: string; alt: string; size: [wide: number, tall: number]; children: string }

const Shot = ({ src, alt, size: [width, height], children }: Props) => (
  <figure className="story__figure shot">
    <img src={src} alt={alt} width={width} height={height} loading="lazy" />
    <figcaption>{children}</figcaption>
  </figure>
)

export default Shot
