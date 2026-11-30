# User Story: Todo Application

## Title

Simple Todo List Manager

## User Story

As a user, I want to create, view, update, and delete todo items so that I can manage my daily tasks effectively.

## Description

I need a simple web application that runs completely on localhost where I can:

- Add new todo items with title, description, and priority
- View all my todo items in a list
- Mark todos as complete/incomplete
- Edit existing todos
- Delete todos I no longer need
- Filter todos by status (all/active/completed)
- See when todos were created

## Acceptance Criteria

- A user can create a new todo with a required title, an optional description, and priority of high, medium, or low
- A user can view all todos in a list format
- A user can click a checkbox to mark a todo as complete
- A user can mark a completed todo as incomplete
- A user can edit todo details
- A user can delete a todo after confirmation
- A user can filter todos by All, Active, or Completed
- Todos display their creation date
- The UI is clean and responsive
- The application runs completely on localhost port 3000
- The database runs locally on the same machine

## Technical Requirements

- Backend: Node.js with Express
- Database: SQLite (file-based, no server installation needed)
- Frontend: Simple HTML, CSS, and JavaScript
- Frontend is served from the Express application on localhost
- RESTful API
- Everything is self-contained on localhost

## Setup Requirements

- Run `npm install` (includes `sqlite3`)
- The database file is created automatically on first run
- Run the application with `npm start`
- Access the application at `http://localhost:3000`
- No database server installation is required

## Priority

High

## Notes

This application is for personal use on a local machine only. SQLite is used for simplicity, so no separate database server is required. Authentication is not required. No cloud deployment is required. Everything runs locally. The implementation should focus on core CRUD functionality and a clean, responsive user interface.
