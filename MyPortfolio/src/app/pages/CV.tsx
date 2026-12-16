import '@css/CV.css'
import { PageHeader } from '@components/index'

// The short version of /cv.md at the top of the repo: change that first.
const experience = [
  {
    org: 'Alloyed',
    about: 'Additive manufacturing · Oxford (hybrid)',
    roles: [
      {
        dates: 'Sep 2026 — Present',
        role: 'Associate Software / Machine Learning Engineer',
        points: [
          "Built the Azure DevOps pipelines for the company's internal AI assistant, with separate development and production stages. They test and deploy only the services that changed.",
          "Built per-user authorisation for the assistant's APIs, so people only get data they're allowed to see.",
          'Building integrations that connect the assistant to Slack, Atlassian and Microsoft 365, including sign-in, backend services and Terraform.',
          'Added Entra ID single sign-on and role-based access control to an internal Next.js dashboard.',
          'Trained a defect segmentation model for microscopy images in PyTorch, exported it to ONNX, and built the GPU inference microservice that runs it on Azure Container Apps.',
          'Improved how the segmentation service handles long-running jobs, and cropped images to the specimen to cut wasted compute.',
        ],
        stack: ['.NET', 'Next.js', 'TypeScript', 'Python', 'PyTorch', 'ONNX', 'Azure', 'Azure DevOps', 'Terraform', 'Docker'],
      },
      {
        dates: 'Sep 2025 — Sep 2026',
        role: 'Software / Machine Learning Engineer',
        points: [
          "Built the company's AI assistant platform from scratch and owned it end to end: frontend, backend APIs, CI/CD, and multi-region Azure infrastructure in Terraform.",
          'Built a dashboard for the business development team in Next.js.',
          'Built large-scale data pipelines for ingestion, backfilling, validation and experiment tracking.',
          'Deployed image segmentation models as an Azure microservice, and built the web pages and APIs that use it.',
        ],
        stack: ['.NET', 'Blazor', 'React', 'Next.js', 'TypeScript', 'GraphQL', 'Python', 'Airflow', 'Azure', 'Terraform', 'Docker'],
      },
    ],
  },
  {
    org: 'University of Bristol',
    roles: [
      {
        dates: 'Jun 2024 — Sep 2024',
        role: 'DevOps Intern, High Performance Computing Group',
        points: [
          'Moved the CI/CD of SimEng, a C++ CPU simulator, from Jenkins to GitHub Actions.',
          'Automated unit, integration and regression tests across macOS and six Linux distributions.',
          'Automated performance benchmarks, so slowdowns are caught before a feature is released.',
        ],
        stack: ['GitHub Actions', 'Docker', 'Jenkins', 'Linux'],
      },
      {
        dates: 'Sep 2023 — May 2024',
        role: 'Software Engineering Teaching Assistant',
        points: [
          'Mentored a student team building software for a real client, covering CI/CD, Docker and agile.',
          'Ran weekly stand-ups and code reviews.',
        ],
      },
    ],
  },
]

const skills = [
  { label: 'Full-stack', items: ['.NET', 'Blazor', 'React', 'Next.js', 'GraphQL', 'FastAPI', 'Django', 'PostgreSQL', 'Tailwind CSS'] },
  { label: 'Cloud and DevOps', items: ['Azure', 'Terraform', 'Docker', 'GitHub Actions', 'Azure DevOps', 'AWS', 'Google Cloud', 'Linux'] },
  { label: 'Languages', items: ['Python', 'C#', 'TypeScript', 'JavaScript', 'SQL', 'Go', 'Java', 'C'] },
  { label: 'ML and AI', items: ['PyTorch', 'Airflow', 'MLflow', 'ONNX', 'Computer vision', 'Azure AI Foundry', 'LangGraph', 'MCP'] },
]

const education = [
  {
    dates: 'Sep 2024 — Aug 2025',
    role: 'MSc Data Science & Machine Learning — Distinction',
    org: 'University College London (UCL)',
    note: 'Algorithmic Trading · Machine Vision · Bayesian Deep Learning · Applied Deep Learning',
  },
  {
    dates: '2021 — 2024',
    role: 'BSc Computer Science — First Class Honours (75%)',
    org: 'University of Bristol',
    note: "Netcraft Prize, for the top ten students in the cohort",
  },
  {
    dates: '2019 — 2021',
    role: 'A-Levels — A*A*A A',
    org: "St Joseph's RC High School, Newport, Wales",
    note: '',
  },
]

/** A job or degree, with its dates across from it. */
const CVHeading = ({ title, dates }: { title: string; dates: string }) => (
  <div className="cv-heading">
    <h4>{title}</h4>
    <span>{dates}</span>
  </div>
)

const CV = () => {
  return (
    <main className="page page--reading">
      <PageHeader
        eyebrow="Curriculum vitae"
        title="CV"
        subtitle="Engineer working across full-stack software, machine learning and AI. MSc in Data Science and Machine Learning (Distinction, UCL) and a First in Computer Science (Bristol)."
      />

      <div className="btn-row fade-up">
        {/* TODO: re-add a "Download CV" button once a phone-free PDF lives at public/cv.pdf */}
        <a className="btn btn--primary" href="mailto:leojacklai.work@gmail.com">Email</a>
        <a className="btn btn--ghost" href="https://www.linkedin.com/in/leo-j-lai/" target="_blank" rel="noreferrer">
          LinkedIn
        </a>
        <a className="btn btn--ghost" href="https://github.com/haelai77" target="_blank" rel="noreferrer">
          GitHub
        </a>
      </div>

      <section className="section fade-up">
        <h2 className="section-title">Experience</h2>
        {experience.map(({ org, about, roles }) => (
          <article key={org} className="card cv-job">
            <h3 className="cv-job__org">{org}</h3>
            {about ? <p className="cv-job__about">{about}</p> : null}
            <ol className="cv-roles">
              {roles.map(({ dates, role, points, stack }) => (
                <li key={role} className="cv-role">
                  <CVHeading title={role} dates={dates} />
                  <ul className="cv-points">
                    {points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                  {stack ? (
                    <div className="tag-row">
                      {stack.map((item) => (
                        <span key={item} className="tag">{item}</span>
                      ))}
                    </div>
                  ) : null}
                </li>
              ))}
            </ol>
          </article>
        ))}
      </section>

      <section className="section fade-up">
        <h2 className="section-title">Skills</h2>
        <div className="cv-skills">
          {skills.map((group) => (
            <div key={group.label} className="card cv-skill-group">
              <span className="label">{group.label}</span>
              <div className="tag-row">
                {group.items.map((item) => (
                  <span key={item} className="tag">{item}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="section fade-up">
        <h2 className="section-title">Education</h2>
        <div className="card cv-education">
          {education.map((entry) => (
            <article key={entry.role} className="cv-entry">
              <CVHeading title={entry.role} dates={entry.dates} />
              <p className="cv-job__about">{entry.org}</p>
              {entry.note ? <p className="cv-note">{entry.note}</p> : null}
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}

export default CV
