# Architecture Design Review

## Review Summary

The proposed single-process Express application with same-origin static UI and SQLite persistence is appropriately scoped for the local single-user story. Core data flow, validation boundaries, and REST endpoints are clear. A few operational details must be explicit in implementation: bind to loopback by default, close database/server handles cleanly, constrain request bodies and field lengths, and keep test databases isolated.

## Architecture Strengths

- **S-1:** SQLite and automatic initialization directly support zero-service local startup (ADR-001).
- **S-2:** Same-origin static UI avoids unnecessary CORS exposure and frontend build dependencies.
- **S-3:** The API contract defines CRUD behavior, validation failures, and status filtering.
- **S-4:** Parameterized SQL and safe text rendering are specified at trust boundaries.

## Design Concerns & Risks

| ID | Severity | Concern | Evidence | Impact | Likelihood | Mitigation |
|---|---|---|---|---|---|---|
| R-1 | Medium | A configurable bind address could expose a personal todo app to the LAN if set broadly. | Deployment Architecture and Security Architecture | Local data may be reachable by other devices. | Low | Default to `127.0.0.1`; document that changing `HOST` changes exposure. |
| R-2 | Medium | SQLite storage can be corrupted or unavailable after abrupt process or filesystem failure. | Data Architecture and Deployment Architecture | Todos may become unavailable or lost. | Low | Use SQLite transactional statements, surface startup errors, and document file backup with server stopped. |
| R-3 | Low | No migration strategy beyond initial schema creation is described. | Data Architecture | Future schema changes may require manual intervention. | Medium | Keep current schema initialization idempotent and document migration need before schema evolution. |
| R-4 | Low | API request size and test database isolation are not specified as concrete values/mechanisms. | API Design and Security Architecture | Oversized requests or test contamination could cause issues. | Low | Set a small JSON body limit and use a temporary DB path per test run. |

## Security Analysis

- **Authentication/session management:** None is appropriate for a local single-user application; loopback binding is important to maintain that threat boundary.
- **Authorization/tenant isolation:** Not applicable because there is one local user and no tenant model.
- **API protection:** Same-origin browser interface, finite body size, route validation, and no permissive CORS.
- **Data protection:** Todos are stored locally in plaintext; the scope contains no stated sensitive-data requirement or encryption key-management model.
- **Secrets:** None required. Configuration should not introduce credentials.
- **Input/output validation:** Enforce title, description, priority, status, and ID constraints; render title and description as text.
- **Dependencies:** Pin a lockfile and use maintained dependencies; installation provenance remains an operational consideration.
- **Logging/auditing:** Avoid logging todo contents; provide useful startup and error logs without sensitive payloads.
- **Threat-model gap:** If the app is exposed beyond localhost, lack of authentication becomes a material risk. Keep loopback as the default and state exposure implications.

## Scalability Assessment

Horizontal scaling is outside scope: separate processes would share a local file with write-lock contention and complicate ownership. Vertical capacity is adequate for a personal list. SQLite is the primary availability and scaling boundary; if concurrent users or remote access become requirements, reassess the database and authentication design.

## Performance Analysis

For small todo lists, a chronological index and one list query per refresh are adequate. No cache, queue, or batching layer is justified. Single-writer SQLite behavior is acceptable at expected local concurrency. Body limits cap parsing work. A benchmark is not necessary for this scope.

## Technology Review

| Component/Decision | Assessment | Alternative | Recommendation |
|---|---|---|---|
| Express | Appropriate | Node HTTP server | Retain |
| SQLite | Appropriate for local single-user use | PostgreSQL | Retain; document local file boundary |
| Vanilla frontend | Appropriate | React | Retain; no frontend build tooling |
| Jest + Supertest | Appropriate | Node test runner | Retain for repeatable API integration coverage |
| No authentication | Appropriate with loopback-only default | Local authentication | Retain unless network access is requested |

## Recommendations (prioritized and actionable)

| Priority | ID | Recommendation | Rationale | Affected Area | Verification |
|---|---|---|---|---|---|
| P1 | REC-1 | Bind the server to `127.0.0.1` by default and document explicit host overrides. | Preserve local-only privacy boundary. | Server/config | Inspect default listener and test startup address. |
| P1 | REC-2 | Set an explicit JSON body limit and enforce field lengths and enum values. | Limit resource use and reject malformed input. | API | Integration tests cover oversized/invalid values. |
| P1 | REC-3 | Ensure tests use a unique temporary SQLite database and clean up handles/files. | Prevent production data contamination and flaky runs. | Tests/database | Run tests repeatedly; verify no production DB created. |
| P2 | REC-4 | Handle startup and shutdown errors explicitly and close the DB cleanly. | Avoid hidden initialization failure or locked data. | Server/database | Exercise app start/stop and a DB initialization failure. |
| P2 | REC-5 | Document offline file backup and the absence of versioned migrations. | Clarify recovery and future schema evolution. | README | Verify operational notes are present. |

## Action Items

| ID | Linked Risk/Recommendation | Action | Owner | Due Gate | Status |
|---|---|---|---|---|---|
| AI-1 | R-1 / REC-1 | Use loopback as the default listen address. | Implementation | Before implementation | Open |
| AI-2 | R-4 / REC-2 | Limit JSON body size and validate all API inputs. | Implementation | Before implementation | Open |
| AI-3 | REC-3 | Isolate integration tests from the runtime database. | Verification | Before release | Open |
| AI-4 | R-2 / REC-4 | Add explicit startup/shutdown error handling. | Implementation | Before release | Open |
| AI-5 | R-3 / REC-5 | Document local database backup and migration limitations. | Documentation | Before release | Open |

## Approval Status

**Status:** Approved with changes

- **Blocking findings:** None; risks are manageable for a single-user local application.
- **Required changes:** Implement the loopback default, validation/body limit, isolated tests, and explicit lifecycle handling in the planned code.
- **Conditions for re-review:** Re-review if the app is exposed remotely, gains multi-user access, or adopts a shared database.
- **Approval rationale:** The architecture fits the requirements and is intentionally simple; the recommendations close the material local-operation risks.
