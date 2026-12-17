/** The synthetic patients, one strip for each biomarker, over the stages that the onsets mark out. */

import { CURVES, PICKED, READINGS, sigmoid, stageAt } from '@utils/syntheticPatients'

const TOP = 1.7
const BOTTOM = -0.7
const LEVELS = [0, 1] // the values every curve runs between

/** How far down its strip a value is drawn, out of 100. */
const down = (value: number) => (((TOP - value) / (TOP - BOTTOM)) * 100).toFixed(1)

/** A vertical line through a strip. */
const upright = (at: number) => `M${at} 0V100`

/** Where each stage starts, and where the last one ends. */
const EDGES = [0, ...CURVES.map(({ onset }) => onset), 100]

const SyntheticPatients = () => (
  <div className="patients">
    {CURVES.map((curve, i) => (
      <div key={curve.onset} className="patients__row">
        <p>
          Biomarker {i + 1}
          <strong>reads {READINGS[i][PICKED].toFixed(2)}</strong>
        </p>
        <div>
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            role="img"
            aria-label={`${curve.gradient > 0 ? 'Rises' : 'Falls'} along a sigmoid with its midpoint at ${curve.onset}, with noisy readings around it`}
          >
            {LEVELS.map((level) => <path key={level} className="patients__level" d={`M0 ${down(level)}H100`} />)}
            {CURVES.slice(0, i + 1).map(({ onset }) => (
              <path key={onset} className="patients__onset" d={upright(onset)} />
            ))}
            <path className="patients__others" d={READINGS[i].map((value, at) => `M${at} ${down(value)}h0`).join('')} />
            <path className="patients__curve" d={`M${READINGS[i].map((_, at) => `${at} ${down(sigmoid(at, curve))}`).join('L')}`} />
            <path className="patients__picked" d={upright(PICKED)} />
            <path className="patients__reading" d={`M${PICKED} ${down(READINGS[i][PICKED])}h0`} />
          </svg>
          {LEVELS.map((level) => (
            <span key={level} className="patients__scale" style={{ top: `${down(level)}%` }} aria-hidden="true">{level}</span>
          ))}
        </div>
      </div>
    ))}
    <div className="patients__row">
      <p>
        True stage{' '}
        <strong>is {stageAt(PICKED)}</strong>
      </p>
      <div className="patients__stages" aria-hidden="true">
        {EDGES.slice(1).map((end, stage) => (
          <span key={end} style={{ width: `${end - EDGES[stage]}%` }} data-picked={stage === stageAt(PICKED) || undefined}>
            {stage}
          </span>
        ))}
      </div>
    </div>
    <div className="patients__row" aria-hidden="true">
      <p className="patients__axis-name">Position along the disease</p>
      <div className="patients__axis">
        <span>0</span>
        <span>{PICKED}</span>
        <span>100</span>
      </div>
    </div>
  </div>
)

export default SyntheticPatients
