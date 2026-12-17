/** The Haar-like features of the cascade's first stage, each drawn over the same training sample. */

import { FEATURES } from '@utils/haarFeatures'
import sample from '../../assets/projects/dart-sample.webp'
import './HaarFeatures.css'

const HaarFeatures = () => (
  <figure className="story__figure">
    <ul className="haar">
      <li>
        <img src={sample} alt="" width={20} height={20} />
        <strong>Training sample</strong>
        <span>20 × 20 pixels</span>
      </li>
      {FEATURES.map(({ whole, inner, brighter, name, matches }, i) => (
        <li key={name}>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <image href={sample} width="20" height="20" />
            {[whole, inner].map(([x, y, width, height], part) => (
              <rect key={part} {...{ x, y, width, height }} data-bright={(part === 1) === brighter} />
            ))}
          </svg>
          <strong>
            {i + 1}. {name}
          </strong>
          <span>{Math.round(matches / 5)}% of samples</span>
        </li>
      ))}
    </ul>
    <figcaption>
      The seven features of the first stage, in the order AdaBoost selected them. The average brightness under{' '}
      <span className="haar__key" data-bright="true">yellow</span> is expected to be higher than under{' '}
      <span className="haar__key" data-bright="false">blue</span>. The percentage is how many of the 500 positive samples the
      feature votes for.
    </figcaption>
  </figure>
)

export default HaarFeatures
