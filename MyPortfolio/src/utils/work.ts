/** What I work on, as shown on Home: each kind of work in a sentence, with the tools it's done in. Software first, then ML and AI. */

import { logo } from './logos'

/** A technology and its logo, from the file's name in assets/techIcons. */
const tech = (label: string, file: string) => ({ label, iconSrc: logo(file) })

export const work = [
  {
    title: 'Full-stack apps',
    about: 'A platform for high-volume data ingestion, statistical process control and monitoring, and internal dashboards, from the database and APIs to the pages.',
    tools: [
      tech('.NET', 'dotnet-core'),
      tech('C#', 'c-sharp'),
      tech('Blazor', 'blazor'),
      tech('TypeScript', 'typescript'),
      tech('React', 'react'),
      tech('Next.js', 'next-js'),
      tech('GraphQL', 'graphql'),
      tech('FastAPI', 'fastapi'),
    ],
  },
  {
    title: 'Cloud and DevOps',
    about: 'Infrastructure as code across regions, and pipelines that test and deploy only what changed.',
    tools: [
      tech('Azure', 'azure'),
      tech('Terraform', 'terraform'),
      tech('Docker', 'docker'),
      tech('GitHub Actions', 'github-actions'),
    ],
  },
  {
    title: 'Data and databases',
    about: 'Ingesting, backfilling and checking large datasets with Airflow, stored in PostgreSQL.',
    tools: [tech('Airflow', 'apache-airflow'), tech('Python', 'python')],
  },
  {
    title: 'AI agents',
    about:
      'An agent platform on Azure AI Foundry, built from scratch: tools over MCP, retrieval (RAG) over the data schema, sandboxed Python, and answers limited to what each person is allowed to see. The Azure side is set up in Terraform.',
    tools: [
      tech('Azure AI Foundry', 'azure'),
      tech('Python', 'python'),
      tech('GraphQL', 'graphql'),
      tech('Terraform', 'terraform'),
      tech('Docker', 'docker'),
    ],
  },
  {
    title: 'Segmentation models in production',
    about:
      'Finding defects in microscope images. I deployed ilastik models and my own PyTorch model as inference microservices: queue-driven Azure Container Apps jobs, with GPUs for the PyTorch one.',
    tools: [
      tech('PyTorch', 'pytorch'),
      tech('Python', 'python'),
      tech('Docker', 'docker'),
      tech('Azure Container Apps', 'azure'),
      tech('Terraform', 'terraform'),
    ],
  },
  {
    title: 'How this site runs',
    about:
      "The pages are on GitHub Pages. PennyPinch's API runs in Docker on an Oracle Cloud VM behind a Cloudflare Tunnel, with a Neon Postgres database. A push to main tests and deploys it.",
    tools: [
      tech('GitHub Actions', 'github-actions'),
      tech('Docker', 'docker'),
      tech('FastAPI', 'fastapi'),
      tech('Cloudflare', 'cloudflare'),
      tech('Neon', 'neon'),
    ],
  },
  { title: 'Up next', about: 'Doing the same on AWS: microservices, and agents on Amazon Bedrock AgentCore.', tools: [] },
]
