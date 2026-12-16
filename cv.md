<!-- The master copy of my CV: everything worth saying, in full. To make a CV for a job, pick the points that fit it, cut to
     one page, and keep the facts as they are here. Update this file first, then MyPortfolio/src/app/pages/CV.tsx and LinkedIn.
     This repo is public: no phone number, address, client names or internal details. -->

# Leo Lai

Full-stack, machine learning and AI engineer · UK

- Email: leojacklai.work@gmail.com
- Site: https://leo-j-lai.dev
- LinkedIn: https://www.linkedin.com/in/leo-j-lai/
- GitHub: https://github.com/haelai77

## Profile

Engineer working across full-stack software, machine learning and AI, in .NET, React, Python, PyTorch, Azure and
Terraform. MSc in Data Science and Machine Learning (Distinction, UCL) and First Class BSc in Computer Science (Bristol,
top ten in the cohort).

## Experience

### Alloyed, additive manufacturing · Oxford, hybrid

**Associate Software / Machine Learning Engineer** · Sep 2026 to present

- Built the Azure DevOps pipelines for the company's internal AI assistant, with separate development and production
  stages. They test and deploy only the services that changed.
- Built per-user authorisation for the assistant's APIs, so people only get data they're allowed to see.
- Building integrations that connect the assistant to Slack, Atlassian and Microsoft 365, including sign-in, backend
  services and Terraform.
- Added Entra ID single sign-on and role-based access control to an internal Next.js dashboard.
- Trained a defect segmentation model for microscopy images in PyTorch, exported it to ONNX, and built the GPU inference
  microservice that runs it on Azure Container Apps.
- Improved how the segmentation service handles long-running jobs, and cropped images to the specimen to cut wasted
  compute.

Stack: .NET, Next.js, TypeScript, Python, PyTorch Lightning, ONNX, Azure, Azure DevOps, Terraform, Docker.

**Software / Machine Learning Engineer** · Sep 2025 to Sep 2026

- Built the company's AI assistant platform from scratch and owned it end to end: frontend, backend APIs, CI/CD, dev
  containers, Azure architecture, and Terraform for multi-region deployment and access control.
- It runs on Azure AI Foundry, with custom GraphQL tools over MCP and pooled code-interpreter sessions.
- Built an internal dashboard for the business development team in Next.js.
- Built large-scale data pipelines for ingestion, backfilling, cleansing, validation and experiment tracking.
- Deployed ilastik segmentation models as an inference microservice on queue-driven Azure Container Apps jobs, and built the
  pages and APIs that use it.

Stack: .NET, Blazor, React, Next.js, TypeScript, GraphQL, REST, Python, PyTorch, Airflow, MLflow, Azure, Azure AI Foundry,
Terraform, Docker, MCP.

### University of Bristol

**DevOps Intern, High Performance Computing Group** · Jun 2024 to Sep 2024

- Moved the CI/CD of SimEng, a C++ CPU simulation framework, from Jenkins to GitHub Actions.
- Automated unit, integration and regression tests in Docker across macOS and six Linux distributions, with GCC and Clang.
- Automated performance benchmarks, so regressions show up before a feature is released.

**Software Engineering Teaching Assistant** · Sep 2023 to May 2024

- Mentored a student team building software for a real client, covering CI/CD, Docker, agile and code review.
- Ran weekly stand-ups and code reviews.

## Projects

- **PennyPinch** (Python, FastAPI, PostgreSQL, React, TypeScript, Docker, Cloudflare): syncs my bank and investment accounts
  through open banking and forecasts my balance 30 days ahead, with a rules engine beside the Chronos-2 model. Includes an AI
  guide that can query the data and find its way around the site. https://leo-j-lai.dev/pennypinch
- **Portfolio landscape** (JavaScript, Canvas, Web Workers): an animated pixel-art Chinese landscape, generated entirely in the
  browser from a word. https://leo-j-lai.dev
- **Industrial sand filter digital twin** (Python, Django, JavaScript, Google Cloud, Docker): a web app built with Nijhuis Saur
  Industries to visualise prototype designs and simulations.
- **Super-scalar RISC CPU simulator** (Python, NumPy): out-of-order execution with a re-order buffer, register renaming, branch
  prediction and vector instructions, on a custom instruction set.
- **Distributed cellular automaton** (Go, AWS EC2): a parallel Game of Life that keeps running when workers or the network fail.
- **Inverse ant-colony car routing** (Python): an agent-based traffic simulation tuned with a genetic algorithm.
- **Scotland Yard AI** (Java): minimax with alpha-beta pruning and bidirectional search over the board.
- **PGM lossless image compression** (C): encodes images as drawing instructions that recreate them pixel for pixel.

## Education

**MSc Data Science and Machine Learning, Distinction** · UCL · Sep 2024 to Aug 2025

- Algorithmic Trading (83), Applied Deep Learning (77), Machine Vision, Bayesian Deep Learning.

**BSc Computer Science, First Class Honours (75%)** · University of Bristol · 2021 to 2024

- Netcraft Prize for the top ten students in the cohort.
- Nominated for best dissertation poster.

**A-Levels, A\*A\*A A** · St Joseph's RC High School, Newport · 2019 to 2021

## Skills

- **Languages:** Python, C#, TypeScript, JavaScript, SQL, Go, Java, C
- **Full-stack:** .NET, Blazor, React, Next.js, GraphQL, FastAPI, Django, PostgreSQL, Tailwind CSS
- **ML and AI:** PyTorch, Airflow, MLflow, LangGraph, MCP, Microsoft Agent Framework, ONNX, pandas, NumPy, computer vision, forecasting
- **Cloud and DevOps:** Azure, Azure AI Foundry, Azure Container Apps, Terraform, Docker, GitHub Actions, Azure DevOps, AWS, Google Cloud, Linux

## Coming up

<!-- Not for a CV yet: move these into Experience once they have shipped. -->

- Deploying microservices on AWS.
- Amazon Bedrock AgentCore.
