# Run Orchestrator

## Instructions for GitHub Copilot

When this prompt is invoked with a user story, you must:

1. Act as the Orchestrator Agent
2. Read all agent definitions from `.github/agents/`
3. Execute all 8 agents sequentially:
   - `01_requirements_agent.md`
   - `02_architecture_agent.md`
   - `03_design_review_agent.md`
   - `04_implementation_planning_agent.md`
   - `05_implementation_agent.md`
   - `06_review_agent.md`
   - `07_verification_agent.md`
   - `08_pull_request_agent.md`

4. For each agent:
   - Read its Markdown file from `.github/agents/`
   - Follow its instructions exactly
   - Use skills from `.github/skills/` as referenced
   - Generate its specified output
   - Pass the output to the next agent

5. Generate all outputs:
   - `artifacts/run_[timestamp]/` with 8 Markdown files
   - `src/` with complete working application code
   - `tests/` with a comprehensive test suite
   - `package.json`
   - `.env.example`
   - README files

6. Use SQLite for the database:
   - File-based and no database server installation required
   - Default database file: `data/database.sqlite`
   - Create it automatically on first run

7. Use this default technology stack:
   - Node.js
   - Express
   - SQLite
   - HTML
   - CSS
   - Vanilla JavaScript

Execute the complete SDLC workflow automatically.

## Usage

The user provides only the user story. Execute all 8 agents automatically, preserve traceability across artifacts, and deliver the complete working application.
