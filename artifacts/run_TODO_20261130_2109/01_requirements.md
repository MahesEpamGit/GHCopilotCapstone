# Requirements Document

## Summary

Build a local, single-user todo manager served at `http://localhost:3000`. Users can create, list, edit, complete, filter, and delete todos. Todo data is stored in a local SQLite database.

## Clarifying Questions & Answers

| ID | Question | Answer | Source/Status |
|---|---|---|---|
| Q-1 | Is authentication required? | No; this is a personal local application. | Simulated from user story |
| Q-2 | Which todo fields are required? | A title is required; description is optional. | User story/example |
| Q-3 | Should priority be supported? | Yes: high, medium, or low. | Example user story |
| Q-4 | Should todos survive application restarts? | Yes, persist them in a local SQLite file. | User story and repository setup guidance |
| Q-5 | Which status filters are needed? | All, Active, and Completed. | Example user story |
| Q-6 | Should deletion require confirmation? | Yes, ask before deleting. | Example user story |
| Q-7 | Is there an external integration? | No; all functionality remains on localhost. | User story |
| Q-8 | Are accessibility and responsive behavior expected? | Provide semantic controls, keyboard-operable actions, and a responsive layout. | Simulated assumption |

## Functional Requirements

| ID | Requirement | Priority | Source/Notes |
|---|---|---|---|
| FR-1 | The system shall create a todo with a non-empty title, optional description, and high, medium, or low priority. | High | User story and example |
| FR-2 | The system shall display all todos, including their title, description, priority, completion state, and creation date. | High | User story and example |
| FR-3 | The system shall allow a todo's completion state to be toggled between active and completed. | High | Example user story |
| FR-4 | The system shall allow a user to edit a todo's title, description, and priority. | High | User story and example |
| FR-5 | The system shall delete a todo only after user confirmation. | High | Example user story |
| FR-6 | The system shall filter displayed todos by all, active, or completed status. | Medium | Example user story |
| FR-7 | The system shall expose RESTful endpoints for todo creation, retrieval, update, and deletion. | High | Technical requirements |
| FR-8 | The system shall persist todos in a local SQLite database and initialize its schema automatically. | High | Technical/setup requirements |
| FR-9 | The Express application shall serve the web interface and API on port 3000 by default. | High | User story |

## Non-Functional Requirements

| ID | Requirement | Measurable Target | Priority | Source/Notes |
|---|---|---|---|---|
| NFR-1 | The application shall run locally without a separate database service. | One `npm start` command after dependency installation; SQLite file auto-created. | High | User story |
| NFR-2 | The interface shall adapt to common desktop and mobile viewport widths. | No horizontal page overflow at 375px and 1280px widths. | Medium | Simulated assumption |
| NFR-3 | The API shall validate user input and safely parameterize database queries. | Invalid inputs receive a 4xx JSON response; SQL values are bound parameters. | High | Technical requirements |
| NFR-4 | The browser shall render user-provided todo text as text, not executable markup. | Stored title and description are safely displayed. | High | Security baseline |

## Acceptance Criteria

| ID | Linked Requirement | Scenario | Given | When | Then |
|---|---|---|---|---|---|
| AC-1 | FR-1 | Create todo | The app is running | A user submits a title and valid priority with optional description | The todo is saved and appears in the list |
| AC-2 | FR-1 | Reject blank title | The app is running | A user submits a blank title | The UI prevents submission and the API rejects invalid title input |
| AC-3 | FR-2, FR-8 | View persisted todos | At least one todo is saved | The list is opened or reloaded | Todos and creation dates are shown, including after server restart |
| AC-4 | FR-3 | Toggle completion | A todo is visible | The user changes its checkbox | Its completed state is saved and shown |
| AC-5 | FR-4 | Edit todo | A todo exists | The user saves revised details | The updated details appear in the list |
| AC-6 | FR-5 | Confirm deletion | A todo exists | The user confirms deletion | The todo is removed; canceling confirmation preserves it |
| AC-7 | FR-6 | Filter todos | Active and completed todos exist | The user chooses a status filter | Only matching todos are shown |
| AC-8 | FR-7 | REST API | The server is running | A client performs supported CRUD requests | The API returns JSON and appropriate success/error status codes |
| AC-9 | FR-9, NFR-1 | Local startup | Dependencies are installed | The user runs `npm start` | The application listens on `localhost:3000` and serves the interface |
| AC-10 | NFR-2, NFR-4 | Responsive safe display | Todos contain user-entered text | The interface renders at desktop and mobile sizes | The layout remains usable and todo text is not interpreted as HTML |

## Assumptions

- **A-1:** The application is single-user and does not require authentication.
- **A-2:** Todo records are retained indefinitely unless explicitly deleted.
- **A-3:** The development database is stored at `data/database.sqlite`, overridable by an environment variable.
- **A-4:** Dates are stored in UTC and presented in the browser's locale.
- **A-5:** Simulated clarifying answers above are assumptions, not stakeholder confirmations.

## Out of Scope

- **OOS-1:** Accounts, authentication, and multi-user collaboration.
- **OOS-2:** Cloud hosting, synchronization, reminders, and external integrations.
- **OOS-3:** Advanced search, recurring tasks, and task due dates.

## Requirements Traceability Matrix

| Requirement ID | User-Story Goal/Rule | Acceptance Criteria | Test Artifact | Status |
|---|---|---|---|---|
| FR-1 | Create todos with title, description, and priority | AC-1, AC-2 | `tests/integration/todos.test.js` | Proposed |
| FR-2 | View todos and creation dates | AC-3 | `tests/integration/todos.test.js` | Proposed |
| FR-3 | Complete and reactivate todos | AC-4 | `tests/integration/todos.test.js` | Proposed |
| FR-4 | Update todo details | AC-5 | `tests/integration/todos.test.js` | Proposed |
| FR-5 | Delete confirmed todos | AC-6 | UI and API integration tests | Proposed |
| FR-6 | Filter by status | AC-7 | `tests/integration/todos.test.js` | Proposed |
| FR-7 | RESTful CRUD interface | AC-8 | `tests/integration/todos.test.js` | Proposed |
| FR-8 | Local SQLite persistence | AC-3 | `tests/integration/todos.test.js` | Proposed |
| FR-9 | Serve app on port 3000 | AC-9 | Startup smoke test | Proposed |
| NFR-1 | Self-contained local operation | AC-9 | Startup smoke test | Proposed |
| NFR-2 | Responsive UI | AC-10 | Manual/browser verification | Proposed |
| NFR-3 | Validate input and parameterize SQL | AC-2, AC-8 | `tests/integration/todos.test.js` | Proposed |
| NFR-4 | Safely render user content | AC-10 | UI review | Proposed |
