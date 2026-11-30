# Implementation Plan

## Implementation Overview

Build a locally runnable Express and SQLite todo app with responsive browser UI, REST CRUD/filter operations, and isolated automated tests. Estimates assume dependencies install and Node.js 20.17+ is available.

## Development Phases

| Phase | Objective | Exit criteria |
|---|---|---|
| Foundation | Configure dependencies, DB schema/connection, and server lifecycle | Server initializes schema and listens on loopback |
| Core | Implement API and browser workflows | CRUD and status filtering work |
| Integration | Add API and persistence tests | Isolated test suite passes |
| Polish | Document setup and validate behavior | README and smoke checks are accurate |

## Task Breakdown

| ID | Description | Effort | Dependencies | Priority | Phase |
|---|---|---:|---|---|---|
| TASK-001 | Add project dependencies, scripts, env example, and ignore rules | 1h | None | Critical | Foundation |
| TASK-002 | Implement schema, SQLite init, parameterized persistence and close | 2h | TASK-001 | Critical | Foundation |
| TASK-003 | Implement Express config, static serving, health route, loopback and lifecycle | 2h | TASK-001, TASK-002 | Critical | Foundation |
| TASK-004 | Implement validated CRUD and status-filter API | 3h | TASK-002, TASK-003 | Critical | Core |
| TASK-005 | Implement accessible, responsive UI and safe content rendering | 3h | TASK-004 | High | Core |
| TASK-006 | Add temporary-DB Jest/Supertest tests | 3h | TASK-004 | High | Integration |
| TASK-007 | Document startup, configuration, API, backup and limitations | 1h | TASK-003, TASK-004 | Medium | Polish |
| TASK-008 | Run tests and startup/UI smoke checks; resolve defects | 1h | TASK-005, TASK-006, TASK-007 | High | Polish |

## Task Dependencies

```mermaid
flowchart LR
  T1[TASK-001] --> T2[TASK-002]
  T1 --> T3[TASK-003]
  T2 --> T3
  T2 --> T4[TASK-004]
  T3 --> T4
  T4 --> T5[TASK-005]
  T4 --> T6[TASK-006]
  T3 --> T7[TASK-007]
  T4 --> T7
  T5 --> T8[TASK-008]
  T6 --> T8
  T7 --> T8
```

## Implementation Order

1. Establish package/configuration foundation.
2. Implement DB initialization and Express lifecycle.
3. Implement and validate the API contract.
4. Build UI and tests once API behavior is defined.
5. Document usage and operational boundaries.
6. Run targeted tests and local smoke checks; update findings with actual outcomes.

## Milestones

| Milestone | Deliverable | Exit criteria |
|---|---|---|
| M1: Runnable foundation | Config, DB, server | Loopback listener and initialized schema |
| M2: Complete app | API and UI | CRUD/filter workflows operate end-to-end |
| M3: Verified delivery | Tests, docs, reports | Focused tests pass; startup instructions checked |

## Potential Blockers & Risks

| Risk | Likelihood/impact | Mitigation |
|---|---|---|
| Native SQLite dependency installation fails | Medium/Medium | Use the supported Node version; investigate install errors before changing persistence |
| DB path is unwritable | Low/High | Create parent directory; surface startup error; allow configured path |
| Tests access production DB | Low/High | Force unique temporary DB path and close/remove it in teardown |

## Resource Requirements

One developer, Node.js 20.17+ and npm, writable local filesystem, and local Jest/Supertest dependencies. No external service is required.

## Timeline Estimate

Approximately 16 developer hours across two working days, including implementation and basic validation. This is a planning estimate, not a duration measurement.
