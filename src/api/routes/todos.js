const express = require('express');

const priorities = new Set(['high', 'medium', 'low']);
const editableFields = new Set(['title', 'description', 'priority', 'completed']);

class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function validateId(value) {
  if (!/^[1-9]\d*$/.test(value) || !Number.isSafeInteger(Number(value))) {
    throw new ApiError(400, 'INVALID_ID', 'Todo ID must be a positive integer.');
  }
  return Number(value);
}

function validateBody(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new ApiError(400, 'INVALID_BODY', 'Request body must be a JSON object.');
  }

  const keys = Object.keys(body);
  if (keys.some((key) => !editableFields.has(key))) {
    throw new ApiError(400, 'UNKNOWN_FIELD', 'Request contains an unsupported field.');
  }

  if (Object.prototype.hasOwnProperty.call(body, 'title')) {
    if (typeof body.title !== 'string' || body.title.trim().length < 1 || body.title.trim().length > 200) {
      throw new ApiError(400, 'INVALID_TITLE', 'Title must contain 1 to 200 characters.');
    }
  }
  if (Object.prototype.hasOwnProperty.call(body, 'description')) {
    if (typeof body.description !== 'string' || body.description.length > 2000) {
      throw new ApiError(400, 'INVALID_DESCRIPTION', 'Description must be at most 2000 characters.');
    }
  }
  if (Object.prototype.hasOwnProperty.call(body, 'priority') && !priorities.has(body.priority)) {
    throw new ApiError(400, 'INVALID_PRIORITY', 'Priority must be high, medium, or low.');
  }
  if (Object.prototype.hasOwnProperty.call(body, 'completed') && typeof body.completed !== 'boolean') {
    throw new ApiError(400, 'INVALID_COMPLETION', 'Completed must be a boolean.');
  }

  return body;
}

function createTodoRouter(database) {
  const router = express.Router();

  router.get('/', async (request, response) => {
    const status = request.query.status || 'all';
    if (!['all', 'active', 'completed'].includes(status)) {
      throw new ApiError(400, 'INVALID_STATUS', 'Status must be all, active, or completed.');
    }

    let sql = 'SELECT * FROM todos';
    const parameters = [];
    if (status !== 'all') {
      sql += ' WHERE completed = ?';
      parameters.push(status === 'completed' ? 1 : 0);
    }
    sql += ' ORDER BY created_at DESC, id DESC';
    response.json(await database.all(sql, parameters));
  });

  router.get('/:id', async (request, response) => {
    const todo = await database.get('SELECT * FROM todos WHERE id = ?', [validateId(request.params.id)]);
    if (!todo) throw new ApiError(404, 'TODO_NOT_FOUND', 'Todo was not found.');
    response.json(todo);
  });

  router.post('/', async (request, response) => {
    const body = validateBody(request.body);
    if (!Object.prototype.hasOwnProperty.call(body, 'title')) {
      throw new ApiError(400, 'INVALID_TITLE', 'Title is required.');
    }

    const now = new Date().toISOString();
    const result = await database.run(
      'INSERT INTO todos (title, description, priority, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
      [body.title.trim(), body.description || '', body.priority || 'medium', now, now],
    );
    response.status(201).json(await database.get('SELECT * FROM todos WHERE id = ?', [result.lastID]));
  });

  router.put('/:id', async (request, response) => {
    const id = validateId(request.params.id);
    const body = validateBody(request.body);
    const fields = Object.keys(body);
    if (fields.length === 0) {
      throw new ApiError(400, 'EMPTY_UPDATE', 'At least one field is required.');
    }

    const columns = {
      title: 'title',
      description: 'description',
      priority: 'priority',
      completed: 'completed',
    };
    const assignments = fields.map((field) => `${columns[field]} = ?`);
    const values = fields.map((field) => {
      if (field === 'title') return body.title.trim();
      if (field === 'completed') return body.completed ? 1 : 0;
      return body[field];
    });
    assignments.push('updated_at = ?');
    values.push(new Date().toISOString(), id);

    const result = await database.run(
      `UPDATE todos SET ${assignments.join(', ')} WHERE id = ?`,
      values,
    );
    if (!result.changes) throw new ApiError(404, 'TODO_NOT_FOUND', 'Todo was not found.');
    response.json(await database.get('SELECT * FROM todos WHERE id = ?', [id]));
  });

  router.delete('/:id', async (request, response) => {
    const result = await database.run('DELETE FROM todos WHERE id = ?', [validateId(request.params.id)]);
    if (!result.changes) throw new ApiError(404, 'TODO_NOT_FOUND', 'Todo was not found.');
    response.status(204).end();
  });

  return router;
}

module.exports = { ApiError, createTodoRouter, validateBody, validateId };
