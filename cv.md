<!-- The master copy of my CV: everything worth saying, in full. To make a CV for a job, pick the points that fit it, cut to
     one page, and keep the facts as they are here. Update this file first, then MyPortfolio/src/utils/cv.ts and LinkedIn.
     This repo is public: no phone number, address, client names or internal details. -->

# Leo Lai

Software engineer: full-stack, data and machine learning · UK

- Email: leojacklai.work@gmail.com
- Site: https://leo-j-lai.dev
- LinkedIn: https://www.linkedin.com/in/leo-j-lai/
- GitHub: https://github.com/haelai77

## Profile

Software engineer building full-stack platforms, data dashboards and the cloud infrastructure behind them, in .NET, React,
Python, Azure and Terraform, with a machine learning background. MSc in Data Science and Machine Learning (Distinction, UCL) and First Class BSc in Computer Science (Bristol,
top ten in the cohort).

## Experience

### Alloyed, additive manufacturing · Oxford, hybrid

**Associate Software / Machine Learning Engineer** (promoted) · Sep 2026 to present

- Trained a defect segmentation model in PyTorch to replace a slower tool, with transfer learning from DINOv2. On optical
  microscope images of unseen samples, its crack score (Dice) is 0.80 against 0.49.
- It is also about 100 times faster, on a GPU rather than a CPU: a typical 42 MP image takes 9 seconds instead of 17 minutes,
  and the largest, 317 MP, 55 seconds instead of 77 minutes.
- Built it as a GPU microservice on Azure Container Apps jobs, scaled from a storage queue by KEDA and provisioned in Terraform.
- Built the Azure DevOps pipelines for the company's internal AI agent, with separate development and production stages. They
  test and deploy only the services that changed.
- Building services that connect the agent to Slack, Atlassian and Microsoft 365, including sign-in, per-user access and
  Terraform.
- Migrating the agent to Amazon Bedrock AgentCore for data sovereignty.
- Added Entra ID single sign-on and role-based access control to an internal Next.js dashboard.

Stack: .NET, Next.js, TypeScript, Python, PyTorch Lightning, ONNX, Azure, Azure DevOps, Terraform, Docker.

**Graduate Software / Machine Learning Engineer** · Sep 2025 to Sep 2026

- Worked mainly on the company's internal data platform, for high-volume ingestion, statistical process control and
  monitoring in additive manufacturing.
- Built its data analysis features full-stack in Blazor, ASP.NET Core, GraphQL, EF Core, SQL Server and Azure storage.
- Integrated an AI agent into the platform that queries and analyses its data, on Azure AI Foundry with custom GraphQL tools
  over MCP and sandboxed Python. Terraform deploys it to several regions.
- Built an internal dashboard for the business development team in Next.js and TypeScript on live CRM data, with validated
  integrations, financial metrics and currency conversion.
- Built large-scale data pipelines in Airflow for ingestion, backfilling, cleansing, validation and experiment tracking.
- Deployed segmentation models, which find cracks and pores in microscopy images, as an inference microservice on queue-driven Azure Container Apps jobs, and built the
  pages and APIs that use it.

Stack: .NET, Blazor, EF Core, SQL Server, React, Next.js, TypeScript, GraphQL, REST, Python, PyTorch, Airflow, MLflow, Azure, Azure AI Foundry,
Terraform, Docker, MCP.

### University of Bristol

**DevOps Intern, High Performance Computing Group** · Jun 2024 to Sep 2024

- Moved the CI/CD of SimEng, a C++ CPU simulation framework, from Jenkins to GitHub Actions.
- Automated unit, integration and regression tests on macOS, and in Docker on Ubuntu, Debian, Red Hat and Rocky Linux, with
  GCC and Clang.
- Automated performance benchmarks, so regressions show up before a feature is released.

**Software Engineering Teaching Assistant** · Sep 2023 to May 2024

- Mentored a student team building software for a real client, covering CI/CD, Docker, agile and code review.
- Ran weekly stand-ups and code reviews.

## Projects

- **PennyPinch** (Python, FastAPI, PostgreSQL, React, TypeScript, Docker, Cloudflare; 2026): syncs my bank and
  investment accounts through open banking and forecasts my balance 30 days ahead, with a rules engine beside the
  Chronos-2 model, which runs in Docker on ONNX Runtime without PyTorch. GitHub Actions tests, builds and deploys it to
  an Oracle Cloud VM, behind Cloudflare Tunnel and Access with no open ports. Backtested every week since
  mid-2022, where the rules engine beat naive, drift and TimesFM. Includes an AI guide that can query the data and find
  its way around the site. https://leo-j-lai.dev/pennypinch
- **Portfolio landscape** (JavaScript, Canvas, Web Workers): an animated pixel-art Chinese landscape, generated entirely in the
  browser from a word. https://leo-j-lai.dev
- **Industrial sand filter digital twin** (Python, Django, JavaScript, Google Cloud, Docker; Sep 2022 to May 2023): a web app built with Nijhuis Saur
  Industries to visualise prototype designs and simulations.
- **Super-scalar RISC CPU simulator** (Python, NumPy): out-of-order execution with a re-order buffer, register renaming, branch
  prediction and vector instructions, on a custom instruction set.
- **Distributed cellular automaton** (Go, AWS EC2; Oct to Dec 2023): a parallel Game of Life that keeps running when workers or the network fail.
- **Inverse ant-colony car routing** (Python): an agent-based traffic simulation tuned with a genetic algorithm.
- **Scotland Yard AI** (Java): minimax with alpha-beta pruning and bidirectional search over the board.
- **PGM lossless image compression** (C): encodes images as drawing instructions that recreate them pixel for pixel.

## Education

**MSc Data Science and Machine Learning, Distinction** · UCL · Sep 2024 to Aug 2025

- Algorithmic Trading (83), Applied Deep Learning (77), Machine Vision, Bayesian Deep Learning.

**BSc Computer Science, First Class Honours (75%)** · University of Bristol · 2021 to 2024

- Netcraft Prize for the top ten students in the cohort.
- Nominated for best dissertation poster.

**A-Levels, A\*A\*A\*A** · St Joseph's RC High School, Newport · 2019 to 2021

- Physics, Chemistry, Maths and Welsh Baccalaureate.

## Skills

- **Languages:** Python, C#, TypeScript, JavaScript, SQL, Go, Java, C
- **Full-stack:** .NET, ASP.NET Core, Blazor, EF Core, React, Next.js, GraphQL, FastAPI, Django, SQL Server, PostgreSQL, Tailwind CSS
- **ML and AI:** PyTorch, Airflow, MLflow, LangGraph, MCP, Microsoft Agent Framework, ONNX, pandas, NumPy, computer vision, forecasting
- **Cloud and DevOps:** Azure, Azure AI Foundry, Azure Container Apps, Terraform, Docker, GitHub Actions, Azure DevOps, AWS, Google Cloud, Linux

## Hobbies

Rock climbing, playing piano, art, and improving my Mandarin and Cantonese. On the site only, not in the PDF.

## Coming up

<!-- Not for a CV yet: move these into Experience once they have shipped. -->

- Deploying microservices on AWS.
