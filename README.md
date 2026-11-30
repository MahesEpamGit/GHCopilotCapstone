# 🤖 Agentic SDLC - Multi-Agent Software Development Lifecycle

## 📝 Local Todo Application

This repository includes a complete local todo manager in `src/`. It supports creating, viewing, editing, completing, filtering, and deleting tasks with SQLite persistence.

### Run the application

Requirements: Node.js 20.17+ and npm.

```bash
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000). The server binds to `127.0.0.1` by default, creates `data/database.sqlite` automatically, and serves both the web interface and REST API. Copy `.env.example` to `.env` to override `PORT`, `HOST`, or `DATABASE_PATH`. Binding to a non-loopback host can make the app available to other devices.

### REST API

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/todos?status=all\|active\|completed` | List/filter todos |
| `GET` | `/api/todos/:id` | View a todo |
| `POST` | `/api/todos` | Create a todo |
| `PUT` | `/api/todos/:id` | Update todo details or completion state |
| `DELETE` | `/api/todos/:id` | Delete a todo |
| `GET` | `/health` | Check server health |

Todos require a title (up to 200 characters); description is optional (up to 2,000 characters), and priority is `high`, `medium`, or `low`. Back up `data/database.sqlite` with the server stopped. This personal local app has no authentication and is not intended for network exposure.

Run automated tests with `npm test`.

## 📖 Overview

An AI-powered multi-agent system that transforms user stories into production-ready code using GitHub Copilot. This system orchestrates eight specialized agents that collaborate through structured Markdown artifacts to execute a complete software development lifecycle workflow.

## ✨ Key Features

- 🤖 Eight specialized AI agents: Requirements, Architecture, Design Review, Planning, Implementation, Review, Verification, and Pull Request
- 📝 Markdown-based workflow with complete traceability
- 🚀 GitHub Copilot-powered agent coordination
- 💻 Application code generation in `src/`
- ✅ Comprehensive test-suite generation
- 🏠 Local-first execution for development and demonstrations
- 📊 Full audit trail from user story to deployable code

## 🏗️ Architecture

The multi-agent system assigns each agent a specific role in the SDLC:

1. **Requirements Agent** — Extract and document requirements
2. **Architecture Agent** — Design the system architecture
3. **Design Review Agent** — Review and validate the design
4. **Implementation Planning Agent** — Break the solution into tasks
5. **Implementation Agent** — Generate working application code
6. **Review Agent** — Perform code review
7. **Verification Agent** — Generate and run tests
8. **Pull Request Agent** — Create pull request documentation

## 📁 Project Structure

```text
.github/
├── agents/       # Agent definitions and orchestrator
└── skills/       # Reusable workflow skills
artifacts/        # Generated Markdown outputs for each run
src/              # Generated application code
tests/            # Generated unit, integration, and E2E tests
examples/         # Sample user stories
prompts/          # Prompt templates
docs/             # Additional documentation
```

## 🚀 Quick Start

### Workflow Prerequisites

- Node.js 20.17+ (for running the generated application)
- GitHub Copilot subscription
- VS Code with the GitHub Copilot extension

### Usage

1. Open GitHub Copilot Chat in VS Code (`Ctrl+Alt+I`).
2. Enable Agent Mode.
3. Run the orchestrator with a user story:

```text
@workspace Execute .github/agents/orchestrator_agent.md

User Story: "As a user, I want to create, view, update, and delete todo items so that I can manage my daily tasks. The app should run on localhost."
```

4. Wait for all eight agents to execute.
5. Review the generated artifacts in `artifacts/run_XXX/`.
6. Review the generated code in `src/`.
7. Install and run the application:

```bash
npm install
npm start
```

> **Note:** SQLite is used for simplicity - it is file-based and requires no database server. The database file is auto-created on first run.

## 📚 The Eight Agents

| Agent | Role | Input | Output |
|---|---|---|---|
| 01 Requirements | Business Analyst | User story | `01_requirements.md` |
| 02 Architecture | Solutions Architect | Requirements | `02_architecture.md` |
| 03 Design Review | Senior Architect | Architecture | `03_design_review.md` |
| 04 Implementation Planning | Technical Lead | Architecture and review | `04_impl_plan.md` |
| 05 Implementation | Full-Stack Developer | Implementation plan | Code in `src/` and implementation summary |
| 06 Review | Code Reviewer | `src/` code | `06_review_report.md` |
| 07 Verification | QA Engineer | `src/` and requirements | Tests and `07_verification_report.md` |
| 08 Pull Request | Release Manager | All workflow artifacts | `08_pr_description.md` |

## 💻 Technology Stack

- **AI:** GitHub Copilot Chat, CLI, and Agent Mode
- **Backend:** Node.js + Express
- **Database:** SQLite (file-based, zero configuration)
- **Frontend:** HTML/CSS/JavaScript or React
- **Testing:** Jest + Supertest
- **Version Control:** Git + GitHub

## 🎓 Capstone Project Goals

This GitHub Copilot Capstone Project demonstrates:

- Multi-agent AI system design
- Agentic workflow automation
- AI-assisted end-to-end SDLC
- Structured artifact generation
- Complete traceability and audit trails
- Production-ready code generation

## 🔄 Workflow Example

```text
User Story
  -> Requirements Agent
  -> Architecture Agent
  -> Design Review Agent
  -> Implementation Planning Agent
  -> Implementation Agent
  -> Review Agent
  -> Verification Agent
  -> Pull Request Agent
  -> Complete delivery package
```

## 📊 Output Example

After execution, the workflow produces:

- `artifacts/run_XXX/` with eight Markdown documents
- `src/` with a complete working application
- `tests/` with a comprehensive test suite
- `package.json` with project dependencies and scripts
- `.env.example` for environment configuration
- Setup and deployment instructions

## 🤝 Contributing

This is a capstone project demonstrating Agentic SDLC workflows with GitHub Copilot.

## 📄 License

MIT License

## 👨‍💻 Author

GitHub Copilot Capstone Project - Agentic SDLC System

---

**Made with 🤖 GitHub Copilot**
