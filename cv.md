<!-- The master copy of my CV: everything worth saying, in full. To make a CV for a job, pick the points that fit it, cut to
     one page, and keep the facts as they are here. Update this file first, then MyPortfolio/src/utils/cv.ts and LinkedIn.
     This repo is public: no phone number, address, client names or internal details. -->

# Leo Lai

Full-stack software and machine learning engineer · UK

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

- Built a containerised GPU service, fed by an Azure queue, that finds cracks and pores in microscope images of 3D-printed
  metal, at over 300 megapixels.
  Wrote the Terraform to run it on Azure Container Apps, with scaling by KEDA.
- Trained the PyTorch segmentation model it runs, with transfer learning from DINOv2. On optical microscope images of unseen
  samples, its crack score (Dice) is 0.80 against 0.49 for the old tool.
- Built a background job system in .NET with the transactional outbox pattern, so that large file deletions survive crashes and
  server restarts.
- Main developer of the company's AI agent. Built the services that connect it to internal data, Slack, Atlassian and
  Microsoft 365, with sign-in and per-user access.
- Built the agent's Azure DevOps pipelines, which test and deploy only the services that changed.
- Designing a cloud-neutral version of the agent, to run on Amazon Bedrock AgentCore as well as Azure.
- Develops with Claude Code and Codex, guided by coding rules written into the team's repositories.
- Represented the company's AI engineering to Series C investors, alongside the CEO and a managing director.

Stack: Python, PyTorch, ONNX, MCP, .NET, SQL Server, Azure, Azure DevOps, Terraform, Docker.

**Graduate Software / Machine Learning Engineer** · Sep 2025 to Sep 2026

- Worked mainly on the company's internal data platform, for high-volume ingestion, statistical process control and
  monitoring in additive manufacturing.
- Built its data analysis features full-stack, from interactive pages with charts, data grids and batch image upload to the
  APIs and database, in Blazor, ASP.NET Core, GraphQL, EF Core, SQL Server and Azure storage.
- Designed the platform's queue-based image analysis pipeline, after jobs of nearly 6 minutes kept timing out. It runs on Azure
  Container Apps, where KEDA scales it from 0 to 20 workers by queue length.
- Built an AI chat page into the platform, with saved conversations and file downloads, for an agent that queries and analyses its data, on Azure AI Foundry with custom GraphQL tools
  over MCP and sandboxed Python.
- Cut the agent's MCP connection times from 12-27 seconds to under one, by moving its tools from Azure Functions to stateless
  servers on Azure Container Apps.
- Merged two Terraform codebases into one, covering live development and production environments.
- Built an internal dashboard for the business development team in Next.js and TypeScript on live CRM data, with financial
  metrics, currency conversion, and single sign-on and role-based access control through Entra ID.

Stack: .NET, Blazor, EF Core, SQL Server, React, Next.js, TypeScript, GraphQL, REST, Python, PyTorch, MLflow, Azure,
Azure AI Foundry, Terraform, Docker, MCP.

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
  mid-2022, where the rules engine beat Chronos-2 and TimesFM. Includes an AI guide that can query the data and find
  its way around the site. https://leo-j-lai.dev/pennypinch
- **Gemini-assisted Chinese practice for Anki** (Python, JavaScript, Gemini API; 2026): an add-on for the flashcard app Anki that turns studied
  words into translation exercises, written and marked by Gemini. The model can only choose between dictionary readings, so it
  can't invent a pronunciation. Falls back to another model when one runs out of requests, and has over 110 automated tests.
  https://leo-j-lai.dev/projects/chinese-practice-anki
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
- **ML and AI:** Claude Code, Codex, MCP, PyTorch, MLflow, LangGraph, Microsoft Agent Framework, ONNX, pandas, NumPy, computer vision, forecasting
- **Cloud and DevOps:** Azure, Azure AI Foundry, Azure Container Apps, Terraform, Docker, GitHub Actions, Azure DevOps, AWS, Google Cloud, Linux

## Hobbies

Rock climbing, playing piano, art, and improving my Mandarin and Cantonese.

## Coming up

<!-- Not for a CV yet: move these into Experience once they have shipped. -->

- Running the AI agent on Amazon Bedrock AgentCore.
