# Implementation Plan

## Implementation Overview

Deliver a single-user todo app using Express, SQLite, and a same-origin vanilla browser client. Scope includes CRUD, completion toggling, status filters, validation, and local persistence. No authentication or cloud deployment is planned. Estimates assume one developer with Node.js available and dependencies installable.

## Development Phases

| Phase | Objective | Entry Criteria | Exit Criteria | Primary Deliverables |
|---|---|---|---|---|
| Foundation | Create project configuration, database schema, and server lifecycle | Requirements and architecture approved | Server initializes schema and listens on loopback | `package.json`, DB modules, server |
| Core Features | Implement API contracts and browser workflows | Foundation complete | CRUD and status filtering work end-to-end | API routes and frontend |
| Integration | Add automated test coverage | Core features available | Isolated API tests pass | Jest/Supertest tests |
| Polish | Document startup, accessibility, and operational limits | Integration test baseline passes | Setup and backup instructions verified | README and run artifacts |

## Detailed Task Breakdown

| Task ID | Phase | Description | Effort (hours) | Dependencies | Priority | Linked Requirements/Design |
|---|---|---|---:|---|---|---|
| TASK-001 | Foundation | Add package scripts/dependencies, environment example, and app structure | 1 | None | Critical | FR-9, NFR-1 |
| TASK-002 | Foundation | Implement SQLite initialization, schema, parameterized access, and lifecycle | 2 | TASK-001 | Critical | FR-8, ADR-001, AI-4 |
| TASK-003 | Foundation | Implement Express server, loopback default, static serving, health endpoint, and error handling | 2 | TASK-001, TASK-002 | Critical | FR-9, REC-1, REC-4 |
| TASK-004 | Core Features | Implement validated CRUD and status-filter API | 3 | TASK-002, TASK-003 | Critical | FR-1–FR-7, REC-2 |
| TASK-005 | Core Features | Implement responsive, accessible UI and safe todo rendering | 3 | TASK-004 | High | FR-1–FR-6, NFR-2, NFR-4 |
| TASK-006 | Integration | Add isolated Jest/Supertest API tests for CRUD, validation, filters, and persistence | 3 | TASK-004 | High | FR-1–FR-8, REC-3 |
| TASK-007 | Polish | Document configuration, startup, API, and SQLite backup limitations | 1 | TASK-003, TASK-004, TASK-005 | Medium | FR-9, REC-5 |
| TASK-008 | Polish | Run tests and startup/UI smoke checks; resolve defects | 1 | TASK-005, TASK-006, TASK-007 | High | AC-1–AC-10 |

## Task Dependencies

TASK-001, then TASK-002 and TASK-003 form the foundation; TASK-004 is the main critical path into UI and test work. UI implementation and integration testing can proceed in parallel once API behavior is stable. Documentation can be drafted in parallel with final validation.

```mermaid
flowchart LR
    TASK001[TASK-001 Project foundation] --> TASK002[TASK-002 SQLite]
    TASK001 --> TASK003[TASK-003 Express server]
    TASK002 --> TASK003
    TASK002 --> TASK004[TASK-004 Todo API]
    TASK003 --> TASK004
    TASK004 --> TASK005[TASK-005 Browser UI]
    TASK004 --> TASK006[TASK-006 Integration tests]
    TASK003 --> TASK007[TASK-007 Documentation]
    TASK004 --> TASK007
    TASK005 --> TASK008[TASK-008 Validation]
    TASK006 --> TASK008
    TASK007 --> TASK008
```

## Implementation Order

1. Complete TASK-001.
2. Complete TASK-002 and TASK-003, including loopback binding and explicit database lifecycle.
3. Implement TASK-004 with input validation, parameterized SQL, structured errors, and body limits.
4. Implement TASK-005 and TASK-006 in parallel after the API contract is stable.
5. Complete TASK-007.
6. Complete TASK-008 by running automated tests and a live startup smoke check.

## Milestones & Deliverables

| Milestone | Target | Included Tasks | Deliverables | Entry Criteria | Exit Criteria |
|---|---|---|---|---|---|
| M1: Runnable foundation | Day 1 | TASK-001–TASK-003 | Configured local server and SQLite schema | Approved design | Server listens on loopback and initializes DB |
| M2: Complete feature set | Day 1 | TASK-004–TASK-005 | API and web interface | M1 complete | User can complete all core workflows |
| M3: Verified delivery | Day 2 | TASK-006–TASK-008 | Tests, documentation, and reports | M2 complete | Tests pass; startup and config instructions checked |

## Potential Blockers & Risks

| ID | Risk/Blocker | Probability | Impact | Trigger | Mitigation | Contingency | Owner |
|---|---|---|---|---|---|---|---|
| R-1 | Native SQLite dependency installation fails for the current Node runtime | Medium | Medium | `npm install` cannot obtain/build sqlite3 | Use a supported Node version and lock dependency versions | Resolve build tools/runtime compatibility without changing DB scope | Developer |
| R-2 | Incorrect database path permissions prevent initialization | Low | High | Startup reports filesystem error | Create parent directory and surface explicit failure | Configure writable `DATABASE_PATH` | Developer |
| R-3 | Tests use or leave behind the production database | Low | High | Test DB path not isolated | Use a temporary unique test path and cleanup | Remove only identified test temp data and rerun | QA |

## Resource Requirements

| Resource | Requirement | Quantity/Capacity | Timing | Notes |
|---|---|---|---|---|
| Developer | Full-stack Node.js implementation | 1 developer, approximately 16 hours | Entire delivery | Estimates include basic verification |
| Runtime | Node.js 20.17+ and npm | One local installation | Foundation | Required by sqlite3 6.x |
| Environment | Windows localhost filesystem | One workspace | Foundation and verification | Writable `data/` directory |
| Test tooling | Jest, Supertest, Express, sqlite3 | Local package installation | Foundation onward | No external services |

## Timeline Estimate

| Workstream/Phase | Estimated Effort | Calendar Duration | Confidence | Assumptions |
|---|---:|---:|---|---|
| Foundation | 5 hours | 0.5 day | Medium | Dependencies install normally |
| Core Features | 6 hours | 0.75 day | Medium | Scope remains as specified |
| Integration | 3 hours | 0.5 day | Medium | Tests use local temp storage |
| Polish | 2 hours | 0.25 day | Medium | No new UX requirements |
| **Total** | **16 hours** | **2 working days** | **Medium** | Includes modest contingency |
