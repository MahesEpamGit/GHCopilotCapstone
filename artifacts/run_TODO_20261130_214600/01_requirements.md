# Requirements

## Summary

Build a single-user todo manager available at `http://localhost:3000`. Users can create, view, update, complete, filter, and delete todos. Data persists in a local SQLite database. The user story and the accompanying example story are the sources of scope.

## Clarifying Questions & Answers

The following questions were considered; answers not explicitly specified by the user are assumptions, not stakeholder confirmations.

| ID | Question | Answer | Source |
|---|---|---|---|
| Q-1 | Is authentication or multi-user access needed? | No; this is a personal localhost app. | Example story |
| Q-2 | What fields does a todo have? | Required title; optional description and priority (`high`, `medium`, `low`). | Example story |
| Q-3 | Should todos persist after restart? | Yes, using a local SQLite file. | Technical requirements |
| Q-4 | Should completion be represented separately from deletion? | Yes; users can mark items complete or active. | Example story |
| Q-5 | Which list filters are needed? | All, Active, and Completed. | Example story |
| Q-6 | Should deletion require confirmation? | Yes, confirm before deleting. | Example story |
| Q-7 | Is network access or an external integration required? | No; bind to loopback by default. | User story and example |
| Q-8 | What accessibility/responsive behavior is expected? | Semantic controls, keyboard-operable actions, and a responsive layout are assumed. | Assumption |

## Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-1 | Create a todo with a non-empty title, optional description, and supported priority. | High |
| FR-2 | Display todos with title, description, priority, completion state, and creation date. | High |
| FR-3 | Toggle a todo between active and completed. | High |
| FR-4 | Update a todo's title, description, and priority. | High |
| FR-5 | Delete a todo only after user confirmation in the interface. | High |
| FR-6 | Filter displayed todos by all, active, or completed status. | Medium |
| FR-7 | Provide REST endpoints for listing, reading, creating, updating, and deleting todos. | High |
| FR-8 | Persist records in SQLite and create the database/schema automatically. | High |
| FR-9 | Serve the interface and API on port 3000 by default. | High |

## Non-Functional Requirements

| ID | Requirement | Measurable target |
|---|---|---|
| NFR-1 | Self-contained local startup without a database service. | After `npm install`, `npm start` starts the app and creates the DB if absent. |
| NFR-2 | Responsive interface. | No horizontal page overflow at 375px and 1280px viewport widths. |
| NFR-3 | Validate requests and parameterize SQL values. | Invalid inputs return 4xx JSON; SQL values are bound parameters. |
| NFR-4 | Render user text safely. | User-provided content is rendered as text, not interpreted as HTML. |
| NFR-5 | Keep unauthenticated personal data local by default. | Listener defaults to `127.0.0.1`. |

## Acceptance Criteria

| ID | Given | When | Then |
|---|---|---|---|
| AC-1 | The app is running | A user submits a valid title and optional fields | The todo is saved and visible in the list. |
| AC-2 | The app is running | A user submits a blank title | The UI prevents submission and the API returns a validation error. |
| AC-3 | A todo has been saved | The page is reloaded or server restarted | The todo and creation date remain available. |
| AC-4 | A todo is visible | The user changes its completion checkbox | The saved completion state changes and is reflected in the UI. |
| AC-5 | A todo exists | The user saves revised details | The updated fields are displayed. |
| AC-6 | A todo exists | The user cancels or confirms deletion | Cancel preserves it; confirm removes it. |
| AC-7 | Active and completed todos exist | The user selects a status filter | Only matching todos are displayed. |
| AC-8 | The server is running | A client performs supported CRUD requests | JSON responses use appropriate success and error status codes. |
| AC-9 | Dependencies are installed | The user runs `npm start` | The app is available at `http://localhost:3000`. |
| AC-10 | Todos contain user-entered text | The UI renders at desktop and mobile widths | The layout remains usable and content is not interpreted as HTML. |

## Assumptions

- The app is single-user; authentication and authorization are not required.
- Todos remain until explicitly deleted.
- The default database path is `data/database.sqlite`, configurable by environment.
- Timestamps are stored in UTC and presented in the browser's locale.
- Clarifying answers above are assumptions where not directly stated by the user.

## Out of Scope

- Accounts, collaboration, cloud synchronization, and remote hosting.
- Due dates, reminders, recurring tasks, and advanced search.
- Encryption at rest and a versioned schema migration framework.

## Requirements Traceability

| Requirement | Acceptance criteria | Verification |
|---|---|---|
| FR-1, FR-2 | AC-1, AC-2, AC-3 | API integration tests and UI smoke check |
| FR-3, FR-4 | AC-4, AC-5 | API integration tests and UI smoke check |
| FR-5, FR-6 | AC-6, AC-7 | API tests and UI smoke check |
| FR-7 | AC-8 | Supertest CRUD/validation tests |
| FR-8 | AC-3 | Temporary-file SQLite persistence test |
| FR-9, NFR-1 | AC-9 | Server startup smoke check |
| NFR-2, NFR-4 | AC-10 | Responsive styles and safe DOM-rendering review |
| NFR-3, NFR-5 | AC-2, AC-8, AC-9 | Validation tests and listener configuration review |
