import type { CSSProperties } from 'react'
import './CV.css'
import { PageHeader, SectionIndex } from '@components/index'
import { Link } from 'react-router-dom'
import { education, experience, headline, hobbies, links, projects, skills, type Role } from '@utils/cv'

const SECTIONS = [
  { id: 'skills', title: 'Skills' },
  { id: 'experience', title: 'Experience', parts: experience.map(({ org }, i) => ({ id: `job-${i}`, title: org })) },
  { id: 'projects', title: 'Projects' },
  { id: 'education', title: 'Education' },
  { id: 'hobbies', title: 'Hobbies' },
]

/** The links at the top. Each has its own colour, and an icon on a 24 by 24 grid: lines, or a solid logo. */
const BUTTONS = [
  {
    label: 'PDF',
    href: '/cv.pdf',
    colour: 'var(--on-accent)',
    main: true, // what most people come here for
    logo: true,
    thin: true, // drawn heavier, to match the others
    icon: 'M23.63 15.3c-.71-.745-2.166-1.17-4.224-1.17-1.1 0-2.377.106-3.761.354a19.443 19.443 0 0 1-2.307-2.661c-.532-.71-.994-1.49-1.42-2.236.817-2.484 1.207-4.507 1.207-5.962 0-1.632-.603-3.336-2.342-3.336-.532 0-1.065.32-1.349.781-.78 1.384-.425 4.4.923 7.381a60.277 60.277 0 0 1-1.703 4.507c-.568 1.349-1.207 2.733-1.917 4.01C2.834 18.53.314 20.34.03 21.758c-.106.533.071 1.03.462 1.42.142.107.639.533 1.49.533 2.59 0 5.323-4.188 6.707-6.707 1.065-.355 2.13-.71 3.194-.994a34.963 34.963 0 0 1 3.407-.745c2.732 2.448 5.145 2.839 6.352 2.839 1.49 0 2.023-.604 2.2-1.1.32-.64.106-1.349-.213-1.704zm-1.42 1.03c-.107.532-.64.887-1.384.887-.213 0-.39-.036-.604-.071-1.348-.32-2.626-.994-3.903-2.059a17.717 17.717 0 0 1 2.98-.248c.746 0 1.385.035 1.81.142.497.106 1.278.426 1.1 1.348zm-7.524-1.668a38.01 38.01 0 0 0-2.945.674 39.68 39.68 0 0 0-2.52.745 40.05 40.05 0 0 0 1.207-2.555c.426-.994.78-2.023 1.136-2.981.354.603.745 1.207 1.135 1.739a50.127 50.127 0 0 0 1.987 2.378zM10.038 1.46a.768.768 0 0 1 .674-.425c.745 0 .887.851.887 1.526 0 1.135-.355 2.874-.958 4.861-1.03-2.768-1.1-5.074-.603-5.962zM6.134 17.997c-1.81 2.981-3.549 4.826-4.613 4.826a.872.872 0 0 1-.532-.177c-.213-.213-.32-.461-.249-.745.213-1.065 2.271-2.555 5.394-3.904Z',
  },
  {
    label: 'DOCX',
    href: '/cv.docx',
    saveAs: 'Leo Lai CV.docx',
    colour: 'light-dark(#185abd, #7fb0f7)',
    icon: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M8.5 12.5l1.5 5 2-4.5 2 4.5 1.5-5',
  },
  { label: 'Email', href: `mailto:${links.email}`, colour: 'var(--accent)', icon: 'M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM3.5 7.5 12 13l8.5-5.5' },
  {
    label: 'LinkedIn',
    href: links.linkedin,
    colour: 'light-dark(#0a66c2, #6cb4f5)',
    logo: true,
    icon: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
  },
  {
    label: 'GitHub',
    href: links.github,
    colour: 'var(--text)',
    logo: true,
    icon: 'M12 0C5.37 0 0 5.37 0 12C0 17.3 3.44 21.79 8.21 23.38C8.8 23.49 8.99 23.14 8.99 22.82C8.99 22.53 9 21.74 8.99 20.74C5.66 21.46 4.97 19.16 4.97 19.16C4.42 17.77 3.63 17.4 3.63 17.4C2.55 16.66 3.72 16.67 3.72 16.67C4.92 16.75 5.55 17.91 5.55 17.91C6.62 19.74 8.36 19.21 9.04 18.9C9.15 18.13 9.46 17.6 9.81 17.3C7.14 17 4.34 15.97 4.34 11.37C4.34 10.06 4.81 8.99 5.58 8.15C5.45 7.85 5.04 6.63 5.7 4.98C5.7 4.98 6.7 4.65 8.99 6.21C9.95 5.94 10.98 5.81 12 5.8C13.02 5.81 14.04 5.94 15 6.21C17.29 4.65 18.3 4.98 18.3 4.98C18.95 6.63 18.54 7.85 18.42 8.15C19.18 8.99 19.65 10.06 19.65 11.37C19.65 15.98 16.85 16.99 14.17 17.29C14.6 17.66 14.99 18.38 14.99 19.5C14.99 21 14.99 22.43 14.99 22.82C14.99 23.14 15.19 23.5 15.8 23.38C20.56 21.79 23.99 17.3 23.99 12C23.99 5.37 18.62 0 12 0Z',
  },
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
        {BUTTONS.map(({ label, href, saveAs, colour, main, logo, thin, icon }) => (
          <a key={label} className={`btn btn--${main ? 'primary' : 'ghost'}`} href={href} download={saveAs} target={saveAs || label === 'Email' ? undefined : '_blank'} rel="noreferrer" style={{ '--c': colour } as CSSProperties}>
            <svg className={logo ? 'cv-links__logo' : undefined} data-thin={thin} viewBox="0 0 24 24" aria-hidden="true">
              <path d={icon} />
            </svg>
            {label}
          </a>
        ))}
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
