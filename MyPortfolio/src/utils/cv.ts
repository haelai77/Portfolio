/** What the CV says, for the page, the PDF and the Word document. The short version of /cv.md at the top of the repo: change that first. */

export const headline = 'Full-Stack Software & Machine Learning Engineer'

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
          "Built a containerised GPU service, fed by an Azure queue, that finds cracks in 300+ MP images of 3D-printed metal.",
          "Trained the PyTorch segmentation model behind it, raising the crack score (Dice, out of 1) from 0.49 to 0.80.",
          "Built a .NET job system (transactional outbox) so that large file deletions survive crashes or server restarts.",
          "Main developer of the company's AI agent, linking it to Slack, Atlassian and Microsoft 365 with per-user access.",
          "Built the agent's CI/CD in Azure DevOps, testing and deploying only the services that changed.",
          'Designing a cloud-neutral version of the agent, to run on Amazon Bedrock AgentCore as well as Azure.',
          "Develop with Claude Code and Codex, guided by coding rules I wrote into the team's repositories.",
          "Represented the company's AI engineering to Series C investors, alongside the CEO and a managing director.",
        ],
        stack: ['Python', 'PyTorch', 'MCP', 'Azure AI Foundry', 'C#', 'SQL Server', 'Azure', 'Azure DevOps', 'Terraform', 'Docker'],
      },
      {
        dates: 'Sep 2025 — Sep 2026',
        role: 'Graduate Software / Machine Learning Engineer',
        points: [
          "Built full-stack features for an internal data platform: Blazor pages with charts, GraphQL APIs and SQL Server.",
          "Designed its queue-based image analysis pipeline, after jobs of nearly 6 minutes kept timing out.",
          "Ran the pipeline on Azure Container Apps, with KEDA scaling it from 0 to 20 workers by queue length.",
          "Built an AI chat page into the platform, using MCP servers to query its GraphQL API and run sandboxed Python.",
          "Cut MCP connection times from 12-27 seconds to under one, by moving from Azure Functions to Container Apps.",
          "Merged two Terraform codebases into one, covering live development and production environments.",
          "Built a Next.js dashboard on live CRM data, with single sign-on and RBAC through Entra ID.",
        ],
        stack: ['C#', 'ASP.NET Core', 'Blazor', 'SQL Server', 'GraphQL', 'MCP', 'Azure AI Foundry', 'Next.js', 'Python', 'Azure', 'Terraform'],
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
    link: 'https://leo-j-lai.dev/projects/pennypinch#how-its-built',
    points: [
      'Built a finance app that pulls my transactions from an open banking API (TrueLayer) and forecasts 30 days ahead.',
      'Automated testing, deployment to an Oracle Cloud VM and nightly encrypted backups with GitHub Actions.',
      'Connected my banks with OAuth 2.0, encrypting the stored tokens, and secured the app behind a Cloudflare login.',
      'My rule-based forecast beat Chronos-2 and TimesFM in weekly backtests from mid-2022, so it is the main one.',
    ],
    stack: ['Python', 'FastAPI', 'PostgreSQL', 'React', 'TypeScript', 'Docker', 'GitHub Actions', 'Cloudflare'],
  },
  {
    dates: '2026',
    role: 'Gemini-Assisted Chinese Practice for Anki',
    link: 'https://leo-j-lai.dev/projects/chinese-practice-anki',
    points: [
      'Built an add-on that turns studied flashcards into translation exercises, written and marked by an LLM.',
      "Limited the LLM to choosing between dictionary readings, so that it can't invent a pronunciation.",
      'Added automatic fallback between Gemini models when one runs out of requests, and over 110 automated tests.',
    ],
    stack: ['Python', 'Gemini API'],
  },
  {
    dates: 'Oct 2023 — Dec 2023',
    role: 'Distributed Cellular Automaton',
    link: 'https://leo-j-lai.dev/projects/distributed-cellular-automaton',
    siteOnly: true,
    points: ['Built a parallel Game of Life on AWS EC2 that keeps running when workers or the network fail.'],
    stack: ['Go', 'AWS'],
  },
  {
    dates: 'Sep 2022 — May 2023',
    role: 'Industrial Sand Filter Digital Twin',
    link: 'https://leo-j-lai.dev/projects/sand-filter-digital-twin',
    siteOnly: true,
    points: [
      'Built a web app with Nijhuis Saur Industries to visualise prototype designs and simulations.',
      'Automated testing and deployment with GitHub Actions, Docker and Google Cloud.',
    ],
    stack: ['Python', 'Django', 'JavaScript', 'Google Cloud', 'Docker'],
  },
]

export const skills = [
  { label: 'AI and data', items: ['Claude Code', 'Codex', 'MCP', 'Azure AI Foundry', 'PyTorch', 'SQL Server', 'PostgreSQL'] },
  { label: 'Languages', items: ['Python', 'C#', 'TypeScript', 'SQL (previously Go, Java and C)'] },
  { label: 'Cloud and infrastructure', items: ['Terraform', 'Azure', 'Docker', 'Azure DevOps', 'GitHub Actions'] },
  { label: 'Full-stack', items: ['ASP.NET Core', 'Blazor', 'EF Core', 'GraphQL', 'Next.js', 'React', 'FastAPI'] },
]

export const hobbies = ['Rock climbing', 'Playing piano', 'Art', 'Improving my Mandarin and Cantonese']

export const education = [
  {
    dates: 'Sep 2024 — Sep 2025',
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
