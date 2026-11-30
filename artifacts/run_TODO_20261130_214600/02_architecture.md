# Architecture

## Executive Summary

Use one Node.js/Express process to serve a same-origin HTML/CSS/vanilla JavaScript client and JSON REST API. SQLite stores todo records locally and initializes on first run. The server binds to loopback by default because authentication is out of scope.

## Technology Stack

| Layer | Choice | Rationale |
|---|---|---|
| Client | HTML, CSS, vanilla JavaScript | Simple interface, no build pipeline |
| Server | Node.js and Express | Small REST service and static hosting |
| Persistence | SQLite via `sqlite3` | Local file; no separate service |
| Tests | Jest and Supertest | Isolated API and persistence verification |

## System Architecture

```mermaid
flowchart LR
  Browser[Browser on localhost] -->|HTML/CSS/JS| Express[Express server]
  Browser -->|JSON CRUD| API[Todo routes]
  Express --> API
  API --> DB[(SQLite file)]
```

The browser uses relative same-origin API URLs. The Express application owns the HTTP and database lifecycles.

## Component Architecture

| Component | Responsibility | Failure behavior |
|---|---|---|
| `src/public/` | Todo forms, list, filters, editing, confirmation, and safe rendering | Display actionable fetch/validation errors |
| `src/server.js` | Configure Express, middleware, static files, health check, and lifecycle | Log startup failure and exit non-zero |
| `src/api/routes/todos.js` | Validate input and implement list/read/create/update/delete | Return structured JSON errors |
| `src/database/connection.js` | Open SQLite, initialize schema, and expose async DB access | Reject initialization/queries; close handle on shutdown |
| `src/database/schema.sql` | Define todo table and index | Startup fails visibly if schema cannot be applied |

## Database Schema

One `todos` table is sufficient. Apply idempotent schema initialization at startup.

| Column | Type | Constraints |
|---|---|---|
| `id` | INTEGER | Primary key, auto-increment |
| `title` | TEXT | Not null; trimmed, 1-200 characters |
| `description` | TEXT | Not null; empty allowed, at most 2,000 characters |
| `priority` | TEXT | Not null; `high`, `medium`, or `low` |
| `completed` | INTEGER | Not null; default 0; constrained to 0 or 1 |
| `created_at` | TEXT | Not null; UTC ISO timestamp |
| `updated_at` | TEXT | Not null; UTC ISO timestamp |

Add an index on `created_at` for newest-first listing. Bind all SQL data values as parameters.

## API Design

Errors use `{"error":{"message":"...","code":"..."}}`. Accept JSON up to 16 KB; validate IDs as positive integers and reject unknown fields.

| Method | Path | Behavior | Success | Main errors |
|---|---|---|---|---|
| GET | `/api/todos?status=all\|active\|completed` | List/filter todos | 200 JSON array | 400 invalid filter |
| GET | `/api/todos/:id` | Read one todo | 200 JSON object | 400 invalid ID, 404 missing |
| POST | `/api/todos` | Create todo | 201 JSON object | 400 invalid body |
| PUT | `/api/todos/:id` | Update supplied fields, including completion | 200 JSON object | 400 invalid input, 404 missing |
| DELETE | `/api/todos/:id` | Delete todo | 204 empty | 400 invalid ID, 404 missing |
| GET | `/health` | Liveness check | 200 JSON | 500 if unavailable |

Creation accepts `{title, description?, priority?}`; defaults are empty description and medium priority. Updates require at least one editable field.

## Security Architecture

- Default to `127.0.0.1`; an explicit `HOST` override can expose the app and must be documented.
- No auth or secrets are required for this local-only scope.
- Limit JSON body size, validate all fields, and use parameterized SQL.
- Render todo content using text nodes/`textContent`, never HTML interpolation.
- Do not enable permissive CORS; the browser client is same-origin.
- Return generic internal errors and avoid logging todo contents or SQL details.

## Scalability & Performance

This is a single-process, single-user local app. SQLite and an indexed list query are adequate for personal collections. Multi-process write contention, caching, pagination, and horizontal scaling are out of scope; reassess storage and authentication before supporting remote or concurrent users.

## Deployment Architecture

```mermaid
flowchart TB
  User[Local user] -->|localhost:3000| App[Node.js + Express]
  App --> Static[Static files: src/public]
  App --> DB[(data/database.sqlite)]
```

Run `npm install`, then `npm start`. `PORT`, `HOST`, and `DATABASE_PATH` may be set via `.env`; the defaults are 3000, `127.0.0.1`, and `data/database.sqlite`. Back up the DB with the server stopped. Startup must fail visibly if the database cannot be initialized; shutdown must close the server and DB.

## Architecture Decision Records

### ADR-001: SQLite file persistence

- **Status:** Accepted
- **Decision:** Use an automatically initialized local SQLite database.
- **Rationale:** Persistence without an additional service.
- **Trade-off:** Suited to one local process, not multi-user remote deployment.

### ADR-002: Same-origin vanilla client

- **Status:** Accepted
- **Decision:** Serve HTML/CSS/JS and the API from Express.
- **Rationale:** Minimal dependencies and no CORS/build setup.
- **Trade-off:** UI remains intentionally small and framework-free.

### ADR-003: Loopback default

- **Status:** Accepted
- **Decision:** Listen on `127.0.0.1` by default.
- **Rationale:** No authentication is included; local binding preserves the intended privacy boundary.
