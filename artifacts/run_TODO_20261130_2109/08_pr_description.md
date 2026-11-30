# Pull Request: Add Local SQLite Todo Manager

## PR Title

`Add a local todo manager with SQLite persistence`

## Summary

Adds a localhost web application for creating, viewing, editing, completing, filtering, and deleting todo items. The Express server serves a responsive vanilla JavaScript interface and a REST API backed by a local SQLite database.

## Related User Story

As a user, I want to create, view, update, and delete todo items so that I can manage my daily tasks. The app should run on localhost:3000 with a simple web interface.

Source: `examples/todo_app_user_story.md`

## Changes Made

### Added

- `src/` Express server, REST API, SQLite setup/schema, and static browser interface.
- `tests/integration/todos.test.js` with eight isolated API/database integration tests.
- `package.json`, `package-lock.json`, and `.env.example`.
- `.gitignore` for dependencies, local database files, secrets, and generated coverage.
- `artifacts/run_TODO_20261130_2109/` with the eight SDLC workflow documents.

### Modified

- `README.md` now documents the application, startup, API, and tests.

### Removed

- None.

## Architecture Decisions

| Decision | Summary | Rationale | ADR/Section |
|---|---|---|---|
| SQLite persistence | File-based local database, auto-initialized | No separate database service required | `02_architecture.md`, ADR-001 |
| Express-served vanilla client | Same-origin HTML/CSS/JS and REST API | No frontend build or CORS setup | `02_architecture.md`, ADR-002 |
| Loopback default | Bind to `127.0.0.1`; allow explicit host override | Keep personal app local by default | `03_design_review.md`, REC-1 |
| `sqlite3` 6.x | Requires Node.js 20.17+ | Removes flagged transitive dependency advisories | Implementation Summary |

## Implementation Details

The API supports `GET`, `POST`, `PUT`, and `DELETE` under `/api/todos`; list requests accept `status=all|active|completed`. Input validation, structured JSON errors, a 16 KB JSON body limit, parameterized SQL, and safe text rendering are implemented. The database is created at `data/database.sqlite` unless `DATABASE_PATH` is set.

See `05_implementation_summary.md` for the file structure and configuration.

## Code Review Summary

- **Overall Status:** Approved
- **Code Quality Score:** 9/10
- **Key Findings:** No blocking correctness or security findings. Local-only deployment is appropriate for the no-auth scope.
- **Open Issues:** Automated browser E2E and DB startup-failure tests are recommended but non-blocking.

See `06_review_report.md`.

## Testing Evidence

### Unit Test Results

No separate unit suite; validation is tested through API integration tests.

### Integration Test Results

`npm test`: 1 suite passed, 8 tests passed, 0 failed.

### E2E Test Results

No automated E2E framework. A live browser smoke test manually exercised create, complete, edit, filter, and confirmed/cancelled deletion.

### Test Coverage Percentage

Coverage was not measured.

`npm audit`: zero vulnerabilities.

## Files Changed

| Folder/File | Change | Purpose |
|---|---|---|
| `.gitignore` | Added | Exclude local dependencies, DB, and environment files |
| `.env.example` | Added | Document safe local configuration defaults |
| `package.json`, `package-lock.json` | Added | Runtime dependencies and start/test scripts |
| `src/config/database.js` | Added | Resolve configured database location |
| `src/database/connection.js` | Added | Initialize SQLite and expose async DB operations |
| `src/database/schema.sql` | Added | Todos table and creation-date index |
| `src/api/routes/todos.js` | Added | Validated CRUD/filter API |
| `src/server.js` | Added | Express setup, static serving, lifecycle, health endpoint |
| `src/public/index.html` | Added | Todo interface structure |
| `src/public/styles.css` | Added | Responsive interface styling |
| `src/public/app.js` | Added | Browser CRUD, filters, and safe rendering |
| `tests/integration/todos.test.js` | Added | API and persistence regression tests |
| `README.md` | Modified | Application setup, API, and local data instructions |
| `artifacts/run_TODO_20261130_2109/` | Added | Requirements through PR documentation |

## Database Changes

Creates a `todos` table with integer ID, title, optional description, priority, completion state, creation timestamp, and update timestamp. An index supports newest-first listing. Schema initialization is idempotent; no separate migration or seed step is required.

## Configuration Changes

New configuration options are provided through `.env` and `.env.example`. The default database file is automatically created on startup.

## Environment Variables Required

| Variable | Required | Description | Example/Safe Default |
|---|---:|---|---|
| `PORT` | No | HTTP port | `3000` |
| `HOST` | No | Listen address | `127.0.0.1` |
| `DATABASE_PATH` | No | SQLite file path | `data/database.sqlite` |

## Deployment Instructions

### Prerequisites

- Node.js 20.17+ and npm.
- Writable local directory for the SQLite file.

### Setup Steps

1. Run `npm install`.
2. Optionally copy `.env.example` to `.env` and adjust local settings.
3. Run `npm start`.
4. Open `http://localhost:3000`.

### Verification Steps

1. Run `npm test`.
2. Request `/health` and expect `{"status":"ok"}`.
3. Create and reload a todo to verify file-backed persistence.

### Rollback Steps

1. Stop the server.
2. Restore the prior application files and package lock.
3. Preserve or back up `data/database.sqlite`; the new app stores data there.

## Known Limitations

- Intended for one local user; no authentication, cloud sync, or remote deployment.
- No versioned migration framework.
- Automated browser E2E tests and startup database-failure tests are not included.
- Database backups should be made with the server stopped.

## Breaking Changes

- The application requires Node.js 20.17+ due to `sqlite3` 6.x. This is a new application in this repository; no existing app runtime is changed.

## Reviewer Checklist

- [x] Code follows project standards
- [x] Integration tests pass
- [x] Security concerns reviewed
- [x] Documentation updated
- [x] Known limitations documented
- [x] Breaking runtime requirement documented
- [x] Database schema documented
- [x] Environment variables documented
- [x] Deployment and rollback instructions defined
- [x] Requirements traceability completed

## Documentation Links

- [Requirements](./01_requirements.md)
- [Architecture](./02_architecture.md)
- [Design Review](./03_design_review.md)
- [Implementation Plan](./04_impl_plan.md)
- [Implementation Summary](./05_implementation_summary.md)
- [Code Review Report](./06_review_report.md)
- [Verification Report](./07_verification_report.md)

## Screenshots

No screenshot artifact was saved. The live browser interface was opened and exercised during verification.
