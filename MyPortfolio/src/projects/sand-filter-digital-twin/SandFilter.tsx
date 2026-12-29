/** The sand filter's digital twin: what it was built with. */

import ProjectPage from '@components/ProjectPage/ProjectPage'
import info from './info'

const SandFilter = () => (
  <ProjectPage info={info} short>
    <p className="story__about">
      It has a Django backend and draws the designs in the browser with JavaScript. IronPython gets the data out of Revit, the design software. GitHub Actions tests it and puts it on Google Cloud in Docker.
    </p>
  </ProjectPage>
)

export default SandFilter
