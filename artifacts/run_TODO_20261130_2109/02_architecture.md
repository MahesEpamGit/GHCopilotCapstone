# Architecture Document

## Executive Summary

The application is a single-process Node.js service that serves a vanilla HTML/CSS/JavaScript client and a JSON REST API. Express handles HTTP, and a local SQLite database stores todos in `data/database.sqlite` by default. There is no authentication because the scope is a single-user localhost tool.

## Technology Stack Recommendations

| Area | Recommendation | Justification | Alternative | Trade-off |
|---|---|---|---|---|
| Frontend | HTML, CSS, vanilla JavaScript | No build step; served from the same origin | React | Fewer dependencies, less component abstraction |
| Backend | Node.js + Express | Requested stack; compact REST API and static hosting | Node HTTP server | Express adds a small dependency |
| Database | SQLite via `sqlite3` | Local file, automatic initialization, no database server | PostgreSQL | SQLite is best suited to a single local instance |
| Authentication | None | Explicitly out of scope for local personal use | Local login | Avoids unnecessary credential handling |
| Tests | Jest + Supertest | Focused API integration tests with isolated temporary DBs; follows repository workflow guidance | Node test runner | Adds test dependencies |

## System Architecture Overview

```mermaid
flowchart LR
    Browser[Browser on localhost] -->|HTML, CSS, JS| Express[Express server]
    Browser -->|JSON CRUD| API[Todo API routes]
    Express --> API
    API --> Service[Todo validation and persistence]
    Service --> DB[(SQLite file)]
```

The server is the sole application process. Browser requests use relative URLs so the web client and API share an origin.

## Component Architecture

| Component | Responsibility | Interfaces | Dependencies | Failure behavior | Requirements |
|---|---|---|---|---|---|
| Static client | Render list, forms, filters, and confirmation | Browser DOM; `/api/todos` | Express static files | Display actionable error state | FR-1–FR-6, FR-9 |
| Express server | Configure port, middleware, static hosting, and lifecycle | HTTP on `PORT` | Routes, database | Log startup failure and exit non-zero | FR-7, FR-9 |
| Todo API | Validate and process CRUD requests | `/api/todos` JSON | SQLite repository | Return structured 4xx/5xx JSON | FR-1–FR-7, NFR-3 |
| SQLite database | Persist todo rows and initialize schema | Parameterized SQL | Local filesystem | Fail startup visibly if initialization fails | FR-8, NFR-1 |

```mermaid
sequenceDiagram
    participant UI as Browser UI
    participant API as Express API
    participant DB as SQLite
    UI->>API: POST /api/todos (JSON)
    API->>API: Validate title, description, priority
    API->>DB: INSERT with bound parameters
    DB-->>API: Inserted row
    API-->>UI: 201 JSON todo
```

## Data Architecture

One `todos` table is sufficient. The application creates it and its index on startup using `CREATE TABLE IF NOT EXISTS`.

| Column | Type | Constraints | Meaning |
|---|---|---|---|
| `id` | INTEGER | Primary key, auto-increment | Stable identifier |
| `title` | TEXT | Not null; trimmed, non-empty; max 200 chars enforced by API | Todo title |
| `description` | TEXT | Not null; empty string allowed; max 2000 chars enforced by API | Optional details |
| `priority` | TEXT | Not null; `high`, `medium`, or `low` | Importance |
| `completed` | INTEGER | Not null; default 0; constrained to 0 or 1 | Completion state |
| `created_at` | TEXT | Not null; UTC ISO timestamp | Creation date |
| `updated_at` | TEXT | Not null; UTC ISO timestamp | Last update time |

Index `idx_todos_created_at` supports stable chronological listing. Updates preserve `created_at`; all values are bound SQL parameters. SQLite file creation is automatic.

```mermaid
erDiagram
    TODO {
        INTEGER id PK
        TEXT title
        TEXT description
        TEXT priority
        INTEGER completed
        TEXT created_at
        TEXT updated_at
    }
```

## API Design

All endpoints are same-origin, unauthenticated JSON endpoints. IDs must be positive integers. Responses use JSON. Errors have shape `{"error":{"message":"...","code":"..."}}`.

| Method | Endpoint | Purpose | Input | Success | Errors |
|---|---|---|---|---|---|
| GET | `/api/todos` | List todos, optionally filtered with `status=all\|active\|completed` | Query string | `200` with array | `400` invalid filter; `500` database |
| GET | `/api/todos/:id` | Get one todo | Path ID | `200` todo | `400` invalid ID; `404` missing |
| POST | `/api/todos` | Create todo | `{title, description?, priority?}` | `201` todo | `400` invalid body |
| PUT | `/api/todos/:id` | Update title, description, priority, and/or completion state | JSON fields | `200` todo | `400` invalid input; `404` missing |
| DELETE | `/api/todos/:id` | Delete todo | Path ID | `204` empty | `400` invalid ID; `404` missing |

Creation example:

```json
{"title":"Plan the day","description":"Review priorities","priority":"medium"}
```

The API defaults omitted description to an empty string, omitted priority to `medium`, and omitted completion to false when creating. Updates require at least one recognized field and validate each supplied value.

## Security Architecture

- Bind to localhost by default; allow explicit `HOST` configuration.
- No authentication or secrets are needed for the local-only use case.
- Limit JSON body size, validate all incoming fields, and use parameterized SQL.
- Client rendering uses text nodes/text content for user-provided strings.
- Do not enable permissive cross-origin access; the client is served by Express.
- Keep error responses generic and avoid returning SQL internals.

## Scalability & Performance Considerations

The single-process local application is optimized for personal use, not multi-instance deployment. Indexed chronological queries and SQLite are sufficient for small todo collections. No cache or queue is needed. SQLite write serialization is accepted for the intended low-concurrency workload.

## Deployment Architecture

```mermaid
flowchart TB
    User[Local user] -->|localhost:3000| App[Node.js + Express]
    App --> Files[Static files in src/public]
    App --> DB[(data/database.sqlite)]
```

Run `npm install`, then `npm start`; the server defaults to port 3000 and the database is initialized automatically. `PORT`, `HOST`, and `DATABASE_PATH` may be configured through `.env`. The database file can be backed up by stopping the server and copying it. No CI/CD, remote monitoring, or recovery service is required for this local tool.

## Architecture Decision Records

### ADR-001: Use SQLite for local persistence

- **Status:** Accepted
- **Context:** The user needs a local personal todo manager without separate services.
- **Decision:** Use an automatically initialized SQLite file.
- **Rationale:** Meets local-only operation and persistence goals with minimal setup.
- **Alternatives Considered:** PostgreSQL, in-memory storage.
- **Consequences:** Single-file persistence is simple; concurrent multi-user scaling is intentionally unsupported.
- **Requirements Addressed:** FR-8, NFR-1.
- **Traceability:** AC-3, AC-9.

### ADR-002: Serve a vanilla client from Express

- **Status:** Accepted
- **Context:** The interface is simple and the app should be self-contained.
- **Decision:** Serve HTML, CSS, and JavaScript from the same Express process and origin.
- **Rationale:** Avoids a frontend build pipeline and cross-origin configuration.
- **Alternatives Considered:** React with separate dev server.
- **Consequences:** Browser logic remains lightweight and directly testable.
- **Requirements Addressed:** FR-9, NFR-2, NFR-4.
- **Traceability:** AC-9, AC-10.
