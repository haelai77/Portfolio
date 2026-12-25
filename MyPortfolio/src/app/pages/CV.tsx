import '@css/CV.css'
import { PageHeader, SectionIndex } from '@components/index'
import { Link } from 'react-router-dom'
import { education, experience, headline, hobbies, links, projects, skills, type Role } from '../../utils/cv'

const SECTIONS = [
  { id: 'skills', title: 'Skills' },
  { id: 'experience', title: 'Experience', parts: experience.map(({ org }, i) => ({ id: `job-${i}`, title: org })) },
  { id: 'projects', title: 'Projects' },
  { id: 'education', title: 'Education' },
  { id: 'hobbies', title: 'Hobbies' },
]

/** A job, project or degree, with its dates across from it. `link` is its page on this site. */
const CVHeading = ({ title, dates, promoted, link }: { title: string; dates: string; promoted?: boolean; link?: string }) => (
  <div className="cv-heading">
    <h4>
      {title} {promoted ? <span className="tag">Promoted</span> : null}
      {link ? (
        <Link className="cv-heading__link" to={link.replace(links.site, '')} aria-label={`More about ${title}`}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M10 5H7a3 3 0 0 0-3 3v9a3 3 0 0 0 3 3h9a3 3 0 0 0 3-3v-3M14 4h6v6M20 4l-9 9" />
          </svg>
        </Link>
      ) : null}
    </h4>
    <span>{dates}</span>
  </div>
)

/** What was done in a job or a project, and with what. */
const CVRole = ({ dates, role, promoted, points, stack, link }: Role) => (
  <>
    <CVHeading title={role} dates={dates} promoted={promoted} link={link} />
    <ul className="cv-points">
      {points.map((point) => (
        <li key={point}>{point}</li>
      ))}
    </ul>
    {stack.length ? (
      <div className="tag-row">
        {stack.map((item) => (
          <span key={item} className="tag">{item}</span>
        ))}
      </div>
    ) : null}
  </>
)

/** The CV page: the words of cv.ts, with an index. */
const CV = () => {
  return (
    <main className="page page--indexed cv">
      <PageHeader eyebrow="Leo Lai" title="CV" subtitle={headline} />

      <div className="btn-row cv-links fade-up">
        <a className="btn btn--primary" href={`mailto:${links.email}`}>Email</a>
        <a className="btn btn--ghost" href="/cv.pdf" target="_blank">
          Open PDF
        </a>
        <a className="btn btn--ghost" href={links.linkedin} target="_blank" rel="noreferrer">
          LinkedIn
        </a>
        <a className="btn btn--ghost" href={links.github} target="_blank" rel="noreferrer">
          GitHub
        </a>
      </div>
      <SectionIndex sections={SECTIONS} />

      <section id="skills" tabIndex={-1} className="section fade-up">
        <h2 className="section-title">Skills</h2>
        <dl className="card cv-skills">
          {skills.map(({ label, items }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{items.join(', ')}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="experience" tabIndex={-1} className="section fade-up">
        <h2 className="section-title">Experience</h2>
        {experience.map(({ org, about, roles }, i) => (
          <article key={org} id={`job-${i}`} tabIndex={-1} className="card cv-job">
            <h3 className="cv-job__org">{org}</h3>
            {about ? <p className="cv-job__about">{about}</p> : null}
            <ol className="cv-roles">
              {roles.map((job) => (
                <li key={job.role} className="cv-role">
                  <CVRole {...job} />
                </li>
              ))}
            </ol>
          </article>
        ))}
      </section>

      <section id="projects" tabIndex={-1} className="section fade-up">
        <h2 className="section-title">Projects</h2>
        <div className="card cv-entries">
          {projects.map((project) => (
            <article key={project.role} className="cv-entry">
              <CVRole {...project} />
            </article>
          ))}
        </div>
      </section>

      <section id="education" tabIndex={-1} className="section fade-up">
        <h2 className="section-title">Education</h2>
        <div className="card cv-entries">
          {education.map(({ dates, role, org, note }) => (
            <article key={role} className="cv-entry">
              <CVHeading title={role} dates={dates} />
              <p className="cv-job__about">{org}</p>
              <p className="cv-note">{note}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="hobbies" tabIndex={-1} className="section fade-up">
        <h2 className="section-title">Hobbies</h2>
        <div className="tag-row">
          {hobbies.map((hobby) => (
            <span key={hobby} className="tag">{hobby}</span>
          ))}
        </div>
      </section>
    </main>
  )
}

export default CV
