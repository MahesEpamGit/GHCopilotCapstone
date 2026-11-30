# Architecture Design Review

## Review Summary

The proposed Express, same-origin client, and SQLite design is appropriate for the single-user localhost story. It keeps setup simple and separates HTTP handling, validation, persistence, and browser behavior. Implementation must retain a loopback default, bounded/validated inputs, safe rendering, isolated test storage, and explicit resource lifecycle handling.

## Strengths

- SQLite auto-initialization meets the no-database-service requirement.
- Same-origin static assets avoid unnecessary CORS configuration.
- CRUD, filtering, validation responses, and data shape are defined.
- Parameterized SQL and safe text rendering are established at trust boundaries.

## Concerns & Risks

| ID | Severity | Concern | Mitigation | Verification |
|---|---|---|---|---|
| R-1 | Medium | Host override can expose unauthenticated personal data to a network. | Keep `127.0.0.1` default and document exposure implications. | Inspect default listener; test startup config. |
| R-2 | Medium | Filesystem or abrupt-process failures can make the DB unavailable. | Surface initialization errors; use orderly close; document offline backup. | Exercise normal startup/shutdown; review error propagation. |
| R-3 | Low | Initial schema has no migration framework. | Keep bootstrap idempotent and document future migration requirement. | Verify repeated initialization and document limitation. |
| R-4 | Low | Unbounded JSON or non-isolated tests could waste resources or alter user data. | Use a small body limit and unique temporary DB per test run. | Test oversized input; confirm test path is isolated. |

## Security Analysis

No authentication is appropriate only while the app remains local. A non-loopback host override changes the threat boundary. Validate IDs, field lengths, priorities, completion values, and query filters; parameterize values; render user strings as text; avoid permissive CORS; cap JSON size; and return generic internal errors. SQLite contents are plaintext by design and no secrets are needed. Do not log todo payloads.

## Scalability & Performance Analysis

Indexed newest-first listing and SQLite are sufficient for one user's local todo list. SQLite's single-writer behavior is acceptable. Remote concurrency, horizontal scaling, and large-list pagination are not current requirements.

## Recommendations

| Priority | ID | Recommendation | Verification |
|---|---|---|---|
| P1 | REC-1 | Bind to loopback by default; clearly document non-loopback override. | Configuration/startup check |
| P1 | REC-2 | Enforce JSON body limit and validate every accepted field. | Invalid, oversized, and boundary input tests |
| P1 | REC-3 | Use temporary SQLite databases for all tests. | Run tests and ensure app DB is not created/modified |
| P2 | REC-4 | Fail startup on DB initialization errors and close DB/server on shutdown. | Lifecycle inspection and startup smoke test |
| P2 | REC-5 | Document offline DB backup and absent schema migrations. | README review |

## Action Items

| ID | Action | Owner | Gate |
|---|---|---|---|
| AI-1 | Use loopback default and document overrides. | Implementation | Before release |
| AI-2 | Apply body, field, ID, and enum validation. | Implementation | Before release |
| AI-3 | Isolate tests from the runtime database. | Verification | Before release |
| AI-4 | Make startup/shutdown errors explicit. | Implementation | Before release |
| AI-5 | Document backup and migration limitations. | Documentation | Before release |

## Approval Status

**Approved with changes.** No architectural blocker exists. The five action items above are conditions of implementation; revisit the design before adding remote access or multiple users.
