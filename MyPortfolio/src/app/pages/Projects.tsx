import '@css/Projects.css'
import { PageHeader } from '@components/index'
import ForecastCard from '@components/ProjectSketches/ForecastCard'
import ScotlandYardCard from '@components/ProjectStories/ScotlandYardCard'
import TimingChart from '@components/ProjectStories/TimingChart'
import ProjectCard from '@components/ProjectSketches/ProjectCard'
import { PENNYPINCH } from '@utils/pages'
import { CRACKS, PROJECTS, type Project } from '@utils/projects'
import type { ComponentProps } from 'react'
import mixedImage from '../../assets/crack-segmentation/mixed-image.webp'
import mixedMarked from '../../assets/crack-segmentation/mixed-marked.webp'
import ankiMarked from '../../assets/projects/anki-marked.webp'
import carsMoving from '../../assets/projects/ant-cars-moving.webp'
import cars from '../../assets/projects/ant-cars.webp'
import snail from '../../assets/projects/cyber-snail.webp'
import dartAfter from '../../assets/projects/dart-after.webp'
import dartBefore from '../../assets/projects/dart-before.webp'
import life from '../../assets/projects/life.webp'

/** Two pictures of the same thing: the first on the left half, the second on the right, and all of the second under the mouse. */
const pair = (before: string, after: string, objectPosition?: string) => (
  <>
    <img src={before} alt="" style={{ objectPosition }} />
    <img src={after} alt="" style={{ objectPosition }} />
  </>
)

/** The projects with real pictures. The rest have a drawing. */
const PICTURES: Record<string, ComponentProps<typeof ProjectCard>['picture']> = {
  [CRACKS.slug]: pair(mixedImage, mixedMarked),
  'chinese-practice-anki': <img src={ankiMarked} alt="" />,
  'risc-cpu-simulator': <TimingChart />,
  'ant-colony-routing': (playing) => <img src={playing ? carsMoving : cars} alt="" />,
  'scotland-yard-ai': <ScotlandYardCard />,
  'dartboard-detector': pair(dartBefore, dartAfter, '50% 24%'),
  'cyber-snail': <img src={snail} alt="" />,
  'distributed-cellular-automaton': <img className="project-card__pixels" src={life} alt="" />,
}

const projectCards = (projects: Project[]) =>
  projects.map((project) => (
    <ProjectCard
      key={project.slug}
      to={`/projects/${project.slug}`}
      title={project.title}
      text={project.summary}
      madeWith={project.madeWith}
      sketch={project.slug}
      picture={PICTURES[project.slug]}
    />
  ))

const Projects = () => {
  return (
    <main className="page">
      <PageHeader
        eyebrow="Things I've built"
        title="Projects"
        subtitle="Machine learning, simulation and web projects, with a write-up for each."
      />

      <ul className="project-cards">
        {projectCards(PROJECTS.slice(0, 1))}
        <ProjectCard
          to={PENNYPINCH}
          title="PennyPinch"
          text="Personal finance transaction aggregator with a 30-day balance forecast, built on Open Banking data, a rules engine and the Chronos-2 model."
          madeWith="Python, FastAPI, PostgreSQL, React, TypeScript, Docker"
          sketch="pennypinch"
          picture={<ForecastCard />}
        />
        {projectCards(PROJECTS.slice(1))}
      </ul>
    </main>
  )
}

export default Projects
