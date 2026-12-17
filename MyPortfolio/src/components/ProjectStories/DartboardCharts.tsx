/** The dartboard detector's two charts: the peak votes of each region in two photos, and the score on every photo. */

import { f1, KEEP, PEAKS, PHOTOS, type Photo } from '@utils/dartboardResults'
import './DartboardDetector.css'

/** The peak votes of every region in two photos, against the threshold. */
export const VotePeaks = () => (
  <div className="peaks">
    {PEAKS.map(({ photo, what, board, votes }) => (
      <div key={photo}>
        <p>
          Photo {photo}, {what}
        </p>
        <ol style={{ '--keep': `${KEEP * 100}%` } as React.CSSProperties}>
          {votes.map((count, i) => {
            const kept = count / votes[0] >= KEEP
            return (
              <li key={i} data-kept={kept || undefined}>
                <span>
                  {i === board ? <strong>Board </strong> : null}
                  {count}
                  <span className="sr-only"> votes, {kept ? 'kept' : 'rejected'}</span>
                </span>
                <i>
                  <b style={{ width: `${(count / votes[0]) * 100}%` }} />
                </i>
              </li>
            )
          })}
        </ol>
      </div>
    ))}
  </div>
)

/** A score from 0 to 1 without and with the Hough filter, as two dots on a line. */
const Change = ({ before, after }: { before: number; after: number }) => (
  <td>
    <span className="sr-only">
      {before.toFixed(2)} with Viola-Jones only, {after.toFixed(2)} with the Hough filter
    </span>
    <i className="scores__track" aria-hidden>
      <i style={{ left: `${before * 100}%`, width: `${(after - before) * 100}%` }} />
      <b style={{ left: `${before * 100}%` }} />
      <b data-after style={{ left: `${after * 100}%` }} />
    </i>
  </td>
)

/** Something added up over the photos. */
const total = (of: (photo: Photo) => number) => PHOTOS.reduce((sum, photo) => sum + of(photo), 0)
/** The average over the photos of F1, for the boxes before or after the filter. */
const averageF1 = (when: 'before' | 'after') => total((p) => f1(p.found, p[when], p.boards)) / PHOTOS.length

/** Every photo: the boards found, the detections, and F1 before and after. */
export const PhotoScores = () => (
  <table className="scores">
    <thead>
      <tr>
        <th scope="col">Photo</th>
        <th scope="col">Found</th>
        <th scope="col">Detections</th>
        <th scope="col">
          <span className="scores__scale">
            <span aria-hidden>0</span>F1 score<span aria-hidden>1</span>
          </span>
        </th>
      </tr>
    </thead>
    <tbody>
      {PHOTOS.map(({ photo, boards, found, before, after }) => (
        <tr key={photo}>
          <th scope="row">{photo}</th>
          <td>
            {found} of {boards}
          </td>
          <td>
            {before} → {after}
          </td>
          <Change before={f1(found, before, boards)} after={f1(found, after, boards)} />
        </tr>
      ))}
    </tbody>
    <tfoot>
      <tr>
        <th scope="row">All</th>
        <td>
          {total((p) => p.found)} of {total((p) => p.boards)}
        </td>
        <td>
          {total((p) => p.before)} → {total((p) => p.after)}
        </td>
        <Change before={averageF1('before')} after={averageF1('after')} />
      </tr>
    </tfoot>
  </table>
)
