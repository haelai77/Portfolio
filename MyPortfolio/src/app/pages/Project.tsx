/** One project's page: what it is, what it was made with, a link to its code, and the story behind it where there is one. */

import '@components/ProjectStories/ProjectStories.css'
import '@css/Formula.css'
import type { ComponentType } from 'react'
import { useParams } from 'react-router-dom'
import PageHeader from '@components/PageHeader/PageHeader'
import AlzheimerStaging from '@components/ProjectStories/AlzheimerStaging'
import AnkiPractice from '@components/ProjectStories/AnkiPractice'
import AntRouting from '@components/ProjectStories/AntRouting'
import CpuSimulator from '@components/ProjectStories/CpuSimulator'
import ProjectNav from '@components/ProjectNav/ProjectNav'
import CrackSegmentation from '@components/ProjectStories/CrackSegmentation'
import CyberSnail from '@components/ProjectStories/CyberSnail'
import DartboardDetector from '@components/ProjectStories/DartboardDetector'
import GameOfLife from '@components/ProjectStories/GameOfLife'
import PgmCompression from '@components/ProjectStories/PgmCompression'
import ScotlandYard from '@components/ProjectStories/ScotlandYard'
import { CRACKS, PROJECTS } from '@utils/projects'

/** The ones without sections to index. */
const SHORT = ['chinese-practice-anki', 'sand-filter-digital-twin', 'pgm-compression']

const STORIES: Record<string, ComponentType> = {
  [CRACKS.slug]: CrackSegmentation,
  'chinese-practice-anki': AnkiPractice,
  'risc-cpu-simulator': CpuSimulator,
  'ant-colony-routing': AntRouting,
  'scotland-yard-ai': ScotlandYard,
  'alzheimers-staging': AlzheimerStaging,
  'cyber-snail': CyberSnail,
  'pgm-compression': PgmCompression,
  'dartboard-detector': DartboardDetector,
  'distributed-cellular-automaton': GameOfLife,
}

const Project = () => {
  const { slug } = useParams()
  const at = PROJECTS.findIndex((p) => p.slug === slug)
  if (at < 0) return <div>Not Found</div>
  const { title, summary, about, madeWith, repo } = PROJECTS[at]
  const Story = STORIES[PROJECTS[at].slug]

  return (
    <main className={`page project ${SHORT.includes(PROJECTS[at].slug) ? 'page--reading' : 'page--indexed'}`}>
      <PageHeader
        back={{ to: '/projects', label: 'Projects' }}
        title={title}
        subtitle={summary}
        status={madeWith}
        actions={
          <>
            <ProjectNav at={`/projects/${PROJECTS[at].slug}`} />
            {repo ? (
              <a className="btn btn--primary" href={repo} target="_blank" rel="noreferrer">
                View on GitHub
              </a>
            ) : null}
          </>
        }
      />
      <div className="project__body">
        {about ? <p className="story__about">{about}</p> : null}
        {Story ? <Story /> : null}
      </div>
      <ProjectNav at={`/projects/${PROJECTS[at].slug}`} />
    </main>
  )
}

export default Project
