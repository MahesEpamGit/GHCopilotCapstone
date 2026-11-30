# GitHub Copilot Instructions

## Default Behavior for User Stories

When a user provides a user story in any of these formats:

- "As a user, I want..."
- "User Story:"
- Starts with "As a [role]..."

Automatically execute the Agentic SDLC workflow by:

1. Reading `.github/agents/orchestrator_agent.md`
2. Executing all 8 agents sequentially as defined in the orchestrator
3. Generating complete SDLC workflow outputs

## Orchestrator Execution

The orchestrator contains all 8 agent instructions inline:

- Agent 1: Requirements Agent
- Agent 2: Architecture Agent
- Agent 3: Design Review Agent
- Agent 4: Implementation Planning Agent
- Agent 5: Implementation Agent
- Agent 6: Review Agent
- Agent 7: Verification Agent
- Agent 8: Pull Request Agent

## Expected Outputs

Generate:

- `artifacts/run_[timestamp]/` folder with 8 Markdown artifacts
- `src/` folder with complete working application code
- `tests/` folder with a comprehensive test suite
- `package.json` with all dependencies, including `sqlite3`
- `.env.example` for configuration
- Complete setup and run instructions

## Technology Stack Default

- Backend: Node.js + Express
- Database: SQLite (file-based, no installation)
- Frontend: HTML + CSS + Vanilla JavaScript
- Testing: Jest + Supertest

## User Experience

The user simply pastes their user story, and the complete SDLC workflow executes automatically, producing a production-ready codebase.

No additional command is needed: the user story triggers the orchestrator.
