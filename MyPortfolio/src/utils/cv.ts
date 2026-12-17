/** What the CV says, for the page and for the LaTeX. The short version of /cv.md at the top of the repo: change that first. */

export const links = {
  email: 'leojacklai.work@gmail.com',
  linkedin: 'https://www.linkedin.com/in/leo-j-lai/',
  github: 'https://github.com/haelai77',
  site: 'https://leo-j-lai.dev',
}

/** A job or a project. Its points run from what a recruiter looks for first to what they look for last. */
export type Role = { dates: string; role: string; promoted?: boolean; points: string[]; stack: string[]; link?: string; /** On the page only, to keep the PDF to one sheet. */ siteOnly?: boolean }

export const experience: { org: string; about?: string; roles: Role[] }[] = [
  {
    org: 'Alloyed',
    about: 'Additive manufacturing · Oxford (hybrid)',
    roles: [
      {
        dates: 'Sep 2026 — Present',
        role: 'Associate Software / Machine Learning Engineer',
        promoted: true,
        points: [
          'Trained a PyTorch vision model that cut a 317 MP microscope image from 77 minutes on CPU to 55 seconds on GPU.',
          'Built it as a GPU microservice on Azure Container Apps, scaled from a queue by KEDA and set up in Terraform.',
          'Set up Azure DevOps pipelines that test and deploy only the microservices that changed.',
          'Raised the crack detection score (Dice) from 0.49 to 0.80 on unseen samples, with transfer learning from DINOv2.',
          'Building integration services for Slack, Atlassian and Microsoft 365, with sign-in and per-user access.',
          'Added Entra ID single sign-on and role-based access control to an internal Next.js dashboard.',
          "Migrating the company's AI agent to Amazon Bedrock AgentCore for data sovereignty.",
        ],
        stack: ['Python', 'PyTorch', 'Next.js', 'TypeScript', 'Azure', 'Azure DevOps', 'AWS', 'Terraform', 'Docker'],
      },
      {
        dates: 'Sep 2025 — Sep 2026',
        role: 'Graduate Software / Machine Learning Engineer',
        points: [
          'Worked on the internal data platform for high-volume ingestion, statistical process control and monitoring.',
          'Built its data analysis pages full-stack in SQL Server, EF Core, GraphQL, ASP.NET Core and Blazor.',
          'Deployed a queue-driven Azure microservice that finds defects in microscope images, with its APIs and pages.',
          'Built Airflow pipelines to ingest, backfill, clean and validate high volumes of data.',
          'Built a Next.js dashboard for the business development team, with live CRM data and financial metrics.',
          'Integrated an AI agent into the platform to query and analyse its data, deployed across regions with Terraform.',
        ],
        stack: ['C#', 'ASP.NET Core', 'Blazor', 'SQL Server', 'GraphQL', 'Next.js', 'Python', 'Airflow', 'Azure', 'Terraform'],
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
          'Automated its tests with GCC and Clang on macOS, and in Docker on Ubuntu, Debian, Red Hat and Rocky Linux.',
          'Automated performance benchmarks, so slowdowns show up before a feature is released.',
        ],
        stack: ['GitHub Actions', 'Docker', 'Jenkins', 'Linux'],
      },
      {
        dates: 'Sep 2023 — May 2024',
        role: 'Software Engineering Teaching Assistant',
        siteOnly: true,
        points: [
          'Mentored a student team building software for a real client, covering CI/CD, Docker, agile and code review.',
          'Ran weekly stand-ups and code reviews.',
        ],
        stack: [],
      },
    ],
  },
]

export const projects: Role[] = [
  {
    dates: '2026',
    role: 'PennyPinch',
    link: 'https://leo-j-lai.dev/pennypinch',
    points: [
      'Built a personal finance app that combines bank transactions through open banking and forecasts 30 days ahead.',
      'Automated testing, image builds and deployment to an Oracle Cloud VM with GitHub Actions.',
      'Dockerised the Chronos-2 forecasting model on ONNX Runtime, so it runs on a small CPU server without PyTorch.',
      'Secured it with Cloudflare Tunnel and Access, no open ports, and bank tokens encrypted at rest.',
      'Backtested the forecasts on every week since mid-2022: my rules engine beat naive, drift and TimesFM models.',
    ],
    stack: ['Python', 'FastAPI', 'PostgreSQL', 'React', 'TypeScript', 'Docker', 'GitHub Actions', 'Cloudflare'],
  },
  {
    dates: 'Oct 2023 — Dec 2023',
    role: 'Distributed Cellular Automaton',
    points: ['Built a parallel Game of Life on AWS EC2 that keeps running when workers or the network fail.'],
    stack: ['Go', 'AWS'],
  },
  {
    dates: 'Sep 2022 — May 2023',
    role: 'Industrial Sand Filter Digital Twin',
    points: [
      'Built a web app with Nijhuis Saur Industries to visualise prototype designs and simulations.',
      'Automated testing and deployment with GitHub Actions, Docker and Google Cloud.',
    ],
    stack: ['Python', 'Django', 'JavaScript', 'Google Cloud', 'Docker'],
  },
]

export const skills = [
  { label: 'Languages', items: ['C#', 'Python', 'TypeScript', 'JavaScript', 'SQL', 'Go', 'Java', 'C'] },
  { label: 'Full-stack', items: ['ASP.NET Core', 'Blazor', 'EF Core', 'React', 'Next.js', 'GraphQL', 'FastAPI', 'Django', 'Tailwind'] },
  { label: 'Data and ML', items: ['SQL Server', 'PostgreSQL', 'Airflow', 'pandas', 'PyTorch', 'MLflow', 'ONNX', 'MCP'] },
  { label: 'Cloud and DevOps', items: ['Azure', 'Terraform', 'Docker', 'GitHub Actions', 'Azure DevOps', 'AWS', 'Google Cloud', 'Linux'] },
]

/** For the page only: the PDF has no room to spare. */
export const hobbies = ['Rock climbing', 'Playing piano', 'Art', 'Improving my Mandarin and Cantonese']

export const education = [
  {
    dates: 'Sep 2024 — Aug 2025',
    role: 'MSc Data Science and Machine Learning — Distinction',
    org: 'University College London (UCL)',
    note: 'Algorithmic Trading · Machine Vision · Bayesian and Applied Deep Learning',
  },
  {
    dates: '2021 — 2024',
    role: 'BSc Computer Science — First Class Honours (75%)',
    org: 'University of Bristol',
    note: "Netcraft Prize, for the top ten students in the cohort",
  },
  {
    dates: '2019 — 2021',
    role: 'A-Levels — A*A*A*A',
    org: "St Joseph's RC High School, Newport, Wales",
    note: 'Physics · Chemistry · Maths · Welsh Baccalaureate',
  },
]
