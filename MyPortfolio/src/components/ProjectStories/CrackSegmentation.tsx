/** The crack and pore model: the problem, the model, how it was trained and how it runs. The figures are from its own tests. */

import { SectionIndex } from '@components/index'
import { PLAN, STEPS } from '@utils/crackDeployment'
import crackImage from '../../assets/crack-segmentation/crack-image.webp'
import crackNew from '../../assets/crack-segmentation/crack-new.webp'
import crackOld from '../../assets/crack-segmentation/crack-old.webp'
import detail from '../../assets/crack-segmentation/detail.webp'
import marked from '../../assets/crack-segmentation/marked.webp'
import mixedImage from '../../assets/crack-segmentation/mixed-image.webp'
import mixedMarked from '../../assets/crack-segmentation/mixed-marked.webp'
import shapes from '../../assets/crack-segmentation/shapes.webp'
import smudgesImage from '../../assets/crack-segmentation/smudges-image.webp'
import smudgesNew from '../../assets/crack-segmentation/smudges-new.webp'
import smudgesOld from '../../assets/crack-segmentation/smudges-old.webp'
import tile from '../../assets/crack-segmentation/tile.webp'
import Diagram from '../Diagram/Diagram'
import Compare from './Compare'
import ModelDiagram from './ModelDiagram'
import Pictures from './Pictures'
import TileBlending from './TileBlending'

const SECTIONS = [
  { id: 'problem', title: 'Problem' },
  { id: 'model', title: 'Model' },
  { id: 'training', title: 'Training' },
  { id: 'results', title: 'Results' },
  { id: 'inference', title: 'Whole-image inference' },
  { id: 'deployment', title: 'Deployment' },
  { id: 'limits', title: 'Limits' },
]

const RESULTS = [
  ['Crack Dice', '0.49', '0.80'],
  ['Pore Dice', '0.96', '0.97'],
  ['Mean Dice', '0.73', '0.89'],
  ['Typical image, 42 megapixels', '17 min', '9 s'],
  ['Largest image, 317 megapixels', '77 min', '55 s'],
]

const CrackSegmentation = () => (
  <>
    <div className="story__figure">
      <Pictures
        pictures={[
          { src: crackImage, alt: 'A thin black crack in grey metal', name: 'Image', note: 'A crack in the micrograph' },
          { src: crackOld, alt: 'The same crack, coloured partly as crack and partly as pore', name: 'Old tool', note: 'Partly labelled as pore' },
          { src: crackNew, alt: 'The same crack, coloured as crack along its length', name: 'New model', note: 'Labelled as a crack' },
        ]}
      />
      <p className="story__key">
        <span data-kind="crack">Crack</span>
        <span data-kind="pore">Pore</span>
      </p>
    </div>

    <SectionIndex sections={SECTIONS} back={{ to: '/projects', label: 'Projects' }} />

    <section id="problem" tabIndex={-1} className="story">
      <h2 className="section-title">Problem</h2>
      <p>
        To assess print quality, specimens are sectioned,
        polished and imaged under a microscope, then measured for cracks and porosity. A typical micrograph is
        between 40 and 85 megapixels, depending on the alloy.
      </p>
      <p>
        The previous tool was a pixel classifier working on local texture features. It took 28 hours to process 100 images, and
        because it had no view of overall shape, it split single cracks into crack and pore segments. It also labelled surface stains as pores.
      </p>
      <div className="story__figure">
        <Pictures
          lazy
          pictures={[
            { src: smudgesImage, alt: 'Grey metal with faint dark smudges', name: 'Image', note: 'Stains and two small pores' },
            { src: smudgesOld, alt: 'The same spot, with several smudges marked as pores', name: 'Old tool', note: 'Stains labelled as pores' },
            { src: smudgesNew, alt: 'The same spot, with only the two real pores marked', name: 'New model', note: 'Only the pores labelled' },
          ]}
        />
      </div>
    </section>

    <section id="model" tabIndex={-1} className="story">
      <h2 className="section-title">Model</h2>
      <p>
        The model labels every pixel as metal, pore, crack or resin. It combines two sources of features, because
        classification needs a wide field of view and localisation needs full resolution: telling a crack from a scratch depends
        on the area around it, while the crack itself can be 1 to 3 pixels wide.
      </p>
      <ul>
        <li>
          <strong>Context</strong> comes from DINOv2 (ViT-S/14), a vision transformer pretrained by Meta on 142 million images. Its
          weights are frozen. The last four layers are concatenated and projected from 1,536 to 256 channels.
        </li>
        <li>
          <strong>Detail</strong> comes from a small convolutional branch on the original pixels, at full, half and quarter
          resolution. DINOv2 produces one vector per 14 × 14 patch, which is too coarse to place a thin crack.
        </li>
        <li>
          <strong>The decoder</strong> follows U-Net. At each scale it upsamples, concatenates the matching detail features
          through a skip connection, and merges them with a 3 × 3 convolution.
        </li>
      </ul>
      <figure className="story__figure story__net">
        <ModelDiagram />
        <figcaption>
          What each layer computes for one real tile, with its channels reduced to three colours. The layers with a coloured outline are
          trained, 1 million parameters in all. DINOv2’s 22 million stay frozen.
        </figcaption>
      </figure>
      <div className="pictures pictures--parts">
        {(
          [
            [tile, 'A square of grey metal with two small cracks', '1. One tile', ''],
            [shapes, 'The same square as a coarse grid of blocks', '2. DINOv2', 'Coarse context'],
            [detail, 'The same square with its finest lines picked out', '3. Detail branch', 'Fine detail'],
            [marked, 'The same square with its cracks and pores marked', '4. Both combined', ''],
          ] as const
        ).map(([src, alt, name, note]) => (
          <figure key={name}>
            <img src={src} alt={alt} width="172" height="172" loading="lazy" />
            <figcaption>
              <strong>{name}</strong>
              {note ? <span>{note}</span> : null}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>

    <section id="training" tabIndex={-1} className="story">
      <h2 className="section-title">Training</h2>
      <p>
        There are 387 expert-labelled patches of 512 × 512 pixels. Of these, 287 are used for training across two alloys,
        49 for validation and 33 for testing, and no specimen appears in more than one of those sets. The other 18 are highly
        porous and were left out. With so few labels, freezing the backbone
        matters: only 4% of the parameters are trained, which limits overfitting and takes about an hour on a laptop GPU.
      </p>
      <p>
        The classes are heavily imbalanced. Cracks are 0.11% of pixels, so a model that never predicted one would still be 99.9%
        accurate. The loss combines weighted cross-entropy with soft Dice:
      </p>
      <math display="block" className="formula">
        <mi>L</mi><mo>=</mo><msub><mi>L</mi><mtext>CE</mtext></msub><mo>+</mo><msub><mi>L</mi><mtext>Dice</mtext></msub>
      </math>
      <math display="block" className="formula">
        <msub><mi>L</mi><mtext>CE</mtext></msub><mo>=</mo><mo>−</mo>
        <mfrac>
          <mrow><munder><mo>∑</mo><mi>i</mi></munder><msub><mi>w</mi><msub><mi>y</mi><mi>i</mi></msub></msub><mi>log</mi><mspace width="0.2em" /><msub><mi>p</mi><mrow><mi>i</mi><mo>,</mo><msub><mi>y</mi><mi>i</mi></msub></mrow></msub></mrow>
          <mrow><munder><mo>∑</mo><mi>i</mi></munder><msub><mi>w</mi><msub><mi>y</mi><mi>i</mi></msub></msub></mrow>
        </mfrac>
      </math>
      <math display="block" className="formula">
        <msub><mi>L</mi><mtext>Dice</mtext></msub><mo>=</mo><mn>1</mn><mo>−</mo>
        <mfrac>
          <mrow><mn>2</mn><munder><mo>∑</mo><mi>i</mi></munder><msub><mi>p</mi><mi>i</mi></msub><msub><mi>g</mi><mi>i</mi></msub></mrow>
          <mrow><munder><mo>∑</mo><mi>i</mi></munder><msub><mi>p</mi><mi>i</mi></msub><mo>+</mo><munder><mo>∑</mo><mi>i</mi></munder><msub><mi>g</mi><mi>i</mi></msub></mrow>
        </mfrac>
      </math>
      <p>
        Cross-entropy weights each pixel <i>i</i> by its true class <i>y</i>: 1.0 for metal, 2.1 for resin, 3.7 for pore and 10.0
        for crack. The Dice term compares the predicted probabilities <i>p</i> with the labels <i>g</i>, and is averaged over the
        classes other than metal. It measures overlap directly, so it is insensitive to the large number of background pixels.
      </p>
      <p>
        Optimisation uses AdamW at a learning rate of 0.001, with rotations, flips and brightness changes of up to 10% as
        augmentation. Early stopping selected epoch 35 of a maximum of 80.
      </p>
    </section>

    <section id="results" tabIndex={-1} className="story">
      <h2 className="section-title">Results</h2>
      <table className="story__results">
        <thead>
          <tr>
            <td />
            <th scope="col">Old tool</th>
            <th scope="col">New model</th>
          </tr>
        </thead>
        <tbody>
          {RESULTS.map(([what, before, after]) => (
            <tr key={what}>
              <th scope="row">{what}</th>
              <td>{before}</td>
              <td>{after}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        The Dice score measures the overlap between predicted and expert masks, from 0 to 1. The test set is 20 whole micrographs
        of specimens that were never used in training, scored on 33 expert-labelled patches covering both alloys. Times
        are on a GPU. A typical image takes 2.7 minutes on a CPU.
      </p>
      <p>
        I also trained a U-Net with a MobileNetV2 encoder as a smaller alternative. It reached a mean Dice of 0.86 and a crack Dice
        of 0.76, so the DINOv2 version was worth its extra size.
      </p>
      <figure className="story__figure">
        <Compare
          under={mixedImage}
          over={mixedMarked}
          alt="Grey metal with four small cracks and about thirty pores, marked in red and blue on one side"
          label="How much of the marked image to show"
        />
        <figcaption>Drag to compare the micrograph with the prediction: cracks in red, pores in blue. The grey smudges are correctly ignored.</figcaption>
      </figure>
    </section>

    <section id="inference" tabIndex={-1} className="story">
      <h2 className="section-title">Whole-image inference</h2>
      <p>
        The network takes a fixed input of 512 × 512 pixels, while the largest micrograph is 317 megapixels, so each image is split
        into tiles and the predictions are combined. A low-resolution pass first finds the specimen and crops to it, so most of
        the empty resin is skipped.
      </p>

      <h3>Overlapping tiles</h3>
      <p>
        The model is least reliable near the edge of a tile, where part of the surrounding context is missing. A crack that crosses
        the edge can look like a pore from one side. With tiles placed edge to edge, neighbouring predictions would also disagree
        along the join and leave a visible seam. Tiles therefore overlap by 128 pixels, so a pixel near the edge of one is
        further inside its neighbour. This costs about 1.8 times as much computation as tiles without overlap.
      </p>
      <TileBlending />

      <h3>Blending</h3>
      <p>
        Each tile gives every pixel four probabilities: metal, pore, crack and resin. Before they are added to the full image, they
        are multiplied by a weight that is 1 in the middle of the tile and falls to almost 0 at its edges. Over the overlap, the
        weight at pixel <i>i</i> from the edge, counted from 1 to 128, is a raised cosine:
      </p>
      <math display="block" className="formula">
        <mi>w</mi><mo stretchy="false">(</mo><mi>i</mi><mo stretchy="false">)</mo>
        <mo>=</mo>
        <mfrac><mn>1</mn><mn>2</mn></mfrac>
        <mo>−</mo>
        <mfrac><mn>1</mn><mn>2</mn></mfrac>
        <mspace width="0.2em" />
        <mi>cos</mi>
        <mrow><mo>(</mo><mfrac><mrow><mi>π</mi><mi>i</mi></mrow><mn>129</mn></mfrac><mo>)</mo></mrow>
      </math>
      <p>
        The horizontal and vertical weights are multiplied together, which also covers corners where four tiles meet. The falling
        side of one tile and the rising side of the next add up to exactly 1, so the result is a weighted average and needs no
        separate normalisation. The last tile in a row is moved back to fit the image, so it can overlap more and the weights there
        can add up to more than 1. This scales all four classes equally, so it does not change the label, which is the class with
        the highest blended value.
      </p>
      <p>
        For example, take a pixel 32 pixels into the overlap. Tile A has a weight of 0.86 there and tile B has 0.14. If A gives a
        crack probability of 0.7 and B, which sees the pixel close to its edge, gives 0.2, the blended value is 0.63. Averaging
        probabilities instead of final labels means a confident prediction outweighs an uncertain one.
      </p>

      <h3>Memory</h3>
      <p>
        Storing four 32-bit probabilities for every pixel of a 317-megapixel image would take about 5&nbsp;GB. Tiles are
        processed one row at a time instead, in batches of up to 8. Once a row is done, no later tile can change its top 384 rows
        of pixels, so these are converted to labels of one byte each and their probabilities are freed. Only the 128 rows shared
        with the next row of tiles are kept. For a square image of that size, the probabilities take about 150&nbsp;MB.
      </p>
      <p>
        Alloy-specific rules then clean up the edges. Cracks that touch the specimen outline are kept for one alloy and removed for
        the other.
      </p>
    </section>

    <section id="deployment" tabIndex={-1} className="story">
      <h2 className="section-title">Deployment</h2>
      <p>
        The model is packaged to run as a microservice on Azure Container Apps, with its infrastructure written in Terraform. Each uploaded image adds a message to
        a queue, and KEDA starts a GPU job for it. The service scales to zero when the queue is empty, so there is no idle GPU cost.
      </p>
      <figure className="story__figure">
        <Diagram
          plan={PLAN}
          steps={STEPS}
          alt="Diagram: the lab app saves a new image to Azure Storage and puts a message on a queue. KEDA sees it and starts a GPU job in Azure Container Apps, which reads the image and saves the results, and the lab app shows the crack and pore areas. Terraform provisions the Container Apps environment."
        />
      </figure>
      <p>
        Jobs authenticate with a managed identity, so no credentials are stored in the container. The identity can read images and
        write results, but cannot delete either. Concurrency is capped, so a large batch takes longer instead of raising costs.
      </p>
    </section>

    <section id="limits" tabIndex={-1} className="story">
      <h2 className="section-title">Limits</h2>
      <ul>
        <li>The test set is small, at 20 images.</li>
        <li>Cracks remain the hardest class. They are a few pixels wide, so a one-pixel boundary error lowers Dice considerably.</li>
        <li>
          GPU times are for the model alone on a laptop RTX 4060. On the same laptop, the finished service took about 45 seconds for a
          typical image and 3.5 minutes for the largest.
        </li>
      </ul>
    </section>
  </>
)

export default CrackSegmentation
