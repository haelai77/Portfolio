/** The layout of a project's page: what it is, what it was made with, a link to its code and the way to the next one. The write-up
 *  goes inside. */

import '@components/ProjectStories/ProjectStories.css'
import '@components/ProjectStories/Formula.css'
import './ProjectPage.css'
import type { ReactNode } from 'react'
import PageHeader from '@components/PageHeader/PageHeader'
import ProjectNav from '@components/ProjectNav/ProjectNav'
import type { Info } from '@utils/pages'

type Props = {
  info: Info
  /** A few words, without sections to index. */
  short?: boolean
  children: ReactNode
}

const ProjectPage = ({ info: { path, name, summary, madeWith, repo }, short, children }: Props) => (
  <main className={`page project ${short ? 'page--reading' : 'page--indexed'}`}>
    <PageHeader
      back={{ to: '/projects', label: 'Projects' }}
      title={name}
      subtitle={summary}
      status={madeWith}
      actions={
        <>
          <ProjectNav at={path} />
          {repo ? (
            <a className="btn btn--primary" href={repo} target="_blank" rel="noreferrer">
              View on GitHub
            </a>
          ) : null}
        </>
      }
    />
    <div className="project__body">{children}</div>
    <ProjectNav at={path} />
  </main>
)

export default ProjectPage
