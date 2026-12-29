/** Every project, as cards. Each comes from its own folder in src/projects: its details from info.ts, and its picture from Card.tsx. */

import '@components/ProjectPage/ProjectPage.css'
import type { ComponentType } from 'react'
import { PageHeader } from '@components/index'
import ProjectCard from '@components/ProjectSketches/ProjectCard'
import { PROJECTS } from '@utils/pages'

const PICTURES = import.meta.glob<ComponentType<{ playing: boolean }>>('/src/projects/*/Card.tsx', { eager: true, import: 'default' })

const Projects = () => {
  return (
    <main className="page">
      <PageHeader
        eyebrow="Things I've built"
        title="Projects"
        subtitle="Machine learning, simulation and web projects, with a write-up for each."
      />

      <ul className="project-cards">
        {PROJECTS.map((project) => (
          <ProjectCard key={project.path} project={project} Picture={PICTURES[`/src${project.path}/Card.tsx`]} />
        ))}
      </ul>
    </main>
  )
}

export default Projects
