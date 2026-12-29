/** The dartboard detector: the Viola-Jones cascade, the circular Hough transform that filters it, the evaluation and the
 *  failure cases. The figures are from the repo's files and from running its code again. */

import { SectionIndex } from '@components/index'
import ProjectPage from '@components/ProjectPage/ProjectPage'
import after from './images/dart-after.webp'
import before from './images/dart-before.webp'
import crop from './images/dart-crop.webp'
import edges from './images/dart-edges.webp'
import votes from './images/dart-votes.webp'
import { PhotoScores, VotePeaks } from './DartboardCharts'
import HaarFeatures from './HaarFeatures'
import Pictures from '@components/ProjectStories/Pictures'
import './DartboardDetector.css'
import info from './info'

const SECTIONS = [
  { id: 'overview', title: 'Overview' },
  { id: 'cascade', title: 'Viola-Jones cascade' },
  { id: 'edges', title: 'Edge detection' },
  { id: 'hough', title: 'Circular Hough transform' },
  { id: 'filtering', title: 'Filtering detections' },
  { id: 'results', title: 'Results' },
  { id: 'limits', title: 'Limits' },
]

const DartboardDetector = () => (
  <ProjectPage info={info}>
    <div className="story__figure">
      <Pictures
        size={[600, 670]}
        pictures={[
          { src: before, alt: 'Part of a photo: a dartboard on a wall above a sign, with eleven overlapping green boxes on and around them', name: 'Viola-Jones only', note: '13 detections in the full photo, one correct' },
          { src: after, alt: 'The same view with one green box round the dartboard and a red box round its scoring area', name: 'With the Hough filter', note: 'Detection in green, ground truth in red' },
        ]}
      />
    </div>

    <SectionIndex sections={SECTIONS} back={{ to: '/projects', label: 'Projects' }} />

    <section id="overview" tabIndex={-1} className="story">
      <h2 className="section-title">Overview</h2>
      <p>
        The detector has two steps. A Viola-Jones cascade proposes regions that may contain a dartboard, and a circular Hough
        transform rejects the regions without strong evidence of a circle. This was university coursework. The cascade was trained
        with OpenCV using the course’s parameters, and I implemented the Hough filter in NumPy.
      </p>
    </section>

    <section id="cascade" tabIndex={-1} className="story">
      <h2 className="section-title">Viola-Jones cascade</h2>
      <p>
        Viola-Jones slides a window over the image at many scales and computes Haar-like features, which are differences in
        brightness between neighbouring rectangles. They are computed from an integral image, where each entry holds the sum of all
        pixels above and to the left of it, so the sum over any upright rectangle takes four lookups.
      </p>
      <p>
        AdaBoost selects the most discriminative features and combines them into a weighted classifier. The cascade has three of
        these in sequence, called stages, with 7, 6 and 6 features. A window is discarded as soon as one stage rejects it.
      </p>
      <HaarFeatures />
      <p>
        Each feature’s value is divided by the standard deviation of the window’s brightness, to reduce the effect of lighting,
        and compared with a learned threshold. The result is a positive or negative vote, and the window passes the stage if the
        votes add up to at least −0.28. A dartboard can therefore fail some of the features and still pass.
      </p>
      <p>
        Features 1, 3 and 5 respond to the segments and the centre of the board. The other four respond mostly to dark corners
        and edges. Every positive sample was generated on a black background, so these probably reflect that background
        more than the board itself.
      </p>
      <p>
        The 500 positive samples were generated from a single dartboard image by varying its viewing angle and contrast, at
        20&nbsp;×&nbsp;20&nbsp;pixels. The 500 negatives came from photos without dartboards. On the training data, the true positive rate was 1
        through the first two stages, while the false positive rate fell to 6.0% after the first and 0.9% after the second. OpenCV
        only reports these rates when it starts training the next stage, so there are none for the third. An image contains many thousands of windows, so this still leaves an average of 16 detections per photo.
      </p>
    </section>

    <section id="edges" tabIndex={-1} className="story">
      <h2 className="section-title">Edge detection</h2>
      <p>
        The Hough transform takes edges as its input, so each detected region is first convolved with two 3&nbsp;×&nbsp;3 Sobel kernels to
        estimate the horizontal and vertical intensity gradients. The kernels are separable, so I apply each as two 1D
        filters: [1, 2, 1] for smoothing and [−1, 0, 1] for the derivative. The two gradients give the magnitude of the edge at
        each pixel and its direction <i>θ</i>.
      </p>
      <p>
        Magnitudes are scaled to between 0 and 255 within each region, and pixels of at least 50 are kept as edges. Scaling per
        region makes the threshold less dependent on lighting, but also amplifies weak edges in regions with little contrast.
      </p>
      <div className="story__figure">
        <Pictures
          lazy
          pictures={[
            { src: crop, alt: 'The middle of a dartboard', name: '1. Region', note: 'Proposed by Viola-Jones' },
            { src: edges, alt: 'White outlines of its rings and wires on black', name: '2. Edges', note: 'Thresholded gradient magnitude' },
            { src: votes, alt: 'A dark square with one bright spot in the middle', name: '3. Hough space', note: 'Votes for each centre' },
          ]}
        />
      </div>
    </section>

    <section id="hough" tabIndex={-1} className="story">
      <h2 className="section-title">Circular Hough transform</h2>
      <p>
        The gradient at any point on a circle lies along the line through its centre. Each edge pixel (<i>x</i>, <i>y</i>)
        therefore votes for the centres (<i>a</i>, <i>b</i>) on that line, at every radius <i>r</i> from 30 to 70&nbsp;pixels:
      </p>
      <math display="block" className="formula">
        <mi>a</mi><mo>=</mo><mi>x</mi><mo>±</mo><mi>r</mi><mspace width="0.17em" /><mi>cos</mi><mspace width="0.17em" /><mi>θ</mi>
        <mspace width="2em" />
        <mi>b</mi><mo>=</mo><mi>y</mi><mo>±</mo><mi>r</mi><mspace width="0.17em" /><mi>sin</mi><mspace width="0.17em" /><mi>θ</mi>
      </math>
      <p>
        Both signs are needed because the board may be lighter or darker than its surroundings, so the centre can be on either
        side of the edge. Votes are accumulated in a 3D array indexed by <i>a</i>, <i>b</i> and <i>r</i>.
      </p>
      <p>
        I then sum over the radius to get a 2D map of centres. A dartboard has several concentric rings, and this combines their
        votes at the bullseye. The disadvantage is that the radius of the circle is lost.
      </p>
      <p>
        Using the gradient direction reduces each pixel to 2 votes per radius, where a standard transform would vote around a
        full circle. The 16 test photos still need about 33 million votes, from 408,000 edge pixels. They are computed in nested
        Python loops, which takes over two minutes. Vectorising them in NumPy would be the first improvement.
      </p>
    </section>

    <section id="filtering" tabIndex={-1} className="story">
      <h2 className="section-title">Filtering detections</h2>
      <p>
        Each region <i>i</i> is scored by the peak <i>m</i> of its 2D Hough space <i>S</i>, which is the number of votes for its
        most likely centre:
      </p>
      <math display="block" className="formula">
        <msub><mi>m</mi><mi>i</mi></msub><mo>=</mo>
        <munder><mi>max</mi><mrow><mi>a</mi><mo>,</mo><mi>b</mi></mrow></munder>
        <mspace width="0.17em" />
        <msub><mi>S</mi><mi>i</mi></msub><mo>(</mo><mi>a</mi><mo>,</mo><mi>b</mi><mo>)</mo>
      </math>
      <p>A region is kept if its peak is at least 86% of the highest peak in the same photo:</p>
      <math display="block" className="formula">
        <msub><mi>m</mi><mi>i</mi></msub>
        <mo>≥</mo>
        <mfrac><mn>220</mn><mn>255</mn></mfrac>
        <mspace width="0.17em" />
        <munder><mi>max</mi><mi>j</mi></munder>
        <mspace width="0.17em" />
        <msub><mi>m</mi><mi>j</mi></msub>
      </math>
      <p>
        The peaks of correctly detected boards range from 20 to 318 votes, so a fixed threshold would not transfer between photos.
        The relative threshold adapts to each photo, but it always keeps at least one region, even if the photo has no dartboard.
      </p>
      <figure className="story__figure">
        <VotePeaks />
        <figcaption>
          Peak votes in every region of two photos. The dashed line is the threshold. In photo 2 the dartboard has six times the
          votes of any other region. In photo 4 five regions are within 13% of each other, so four false positives are kept.
        </figcaption>
      </figure>
    </section>

    <section id="results" tabIndex={-1} className="story">
      <h2 className="section-title">Results</h2>
      <p>
        I evaluated the detector on 16 photos containing 21 dartboards. The Hough filter reduced the number of detections from 251
        to 21 and kept all 13 of the boards that Viola-Jones had found.
      </p>
      <p>
        A detection is correct if its intersection over union with the ground truth is at least 0.5, meaning the area shared by
        the two boxes divided by the total area they cover. Recall is the proportion of boards found, precision is the proportion
        of detections that are correct, and F1 is their harmonic mean. Averaged over the photos, recall was unchanged at 0.72 and
        F1 increased from 0.13 to 0.70.
      </p>
      <p>
        The ground truth boxes approximate the scoring area of each board and leave out the surrounding ring of numbers. They are
        typically about 70% as wide as the whole board, and some cut into the outermost scoring ring.
      </p>
      <figure className="story__figure">
        <PhotoScores />
        <figcaption>
          F1 for each photo with Viola-Jones only (ring) and with the Hough filter (dot). Nine photos reach 1. The three at 0 had no
          correct detection from Viola-Jones, so filtering could not improve them.
        </figcaption>
      </figure>
    </section>

    <section id="limits" tabIndex={-1} className="story">
      <h2 className="section-title">Limits</h2>
      <ul>
        <li>
          The cascade limits recall. All eight missed boards had no Viola-Jones detection with enough overlap. Most are seen at an
          angle or partly occluded, and the training samples came from a single board.
        </li>
        <li>A board seen at an angle appears as an ellipse. Its gradients do not meet at one centre, so its Hough peak is weaker.</li>
        <li>Boards less than 60&nbsp;pixels wide have no ring within the radius range, so they receive few genuine votes.</li>
        <li>
          The relative threshold can suppress a second board. In photo 15 the region around the second board reached only 77%
          of the highest peak, so it would have been rejected even with a close fit.
        </li>
        <li>
          The scores depend on how the ground truth was drawn. The boxes are not equally tight in every photo, and several correct
          detections are close to the 0.5 overlap limit. Boxes around the whole board would give a lower F1 score.
          I also adjusted the boxes in four photos when adding the filter, and with the original boxes F1 is 0.51.
        </li>
        <li>The radius range and threshold were tuned on the same 16 photos, so the scores are likely to be optimistic.</li>
        <li>
          I later attempted non-maximum suppression, which removes overlapping detections. The filtered list is never assigned, so
          it has no effect, and it is not part of these results.
        </li>
      </ul>
      <p>
        The course supplied the photos, the training images and commands, and starter code for running the cascade. The Hough
        filter, the evaluation and the ground truth boxes are my own work.
      </p>
    </section>
  </ProjectPage>
)

export default DartboardDetector
