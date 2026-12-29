/** PGM compression: a picture drawn from its list of instructions. */

import ProjectPage from '@components/ProjectPage/ProjectPage'
import PlayableSketch from '@components/ProjectStories/PlayableSketch'
import { drawing } from './drawing'
import info from './info'

const PgmCompression = () => (
  <ProjectPage info={info} short>
    <p className="story__about">
      The program reads a PGM image and writes the list of instructions that draws it. Running the list gives back the same image, pixel for pixel.
    </p>
    <PlayableSketch draw={drawing} />
  </ProjectPage>
)

export default PgmCompression
