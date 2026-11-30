const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const request = require('supertest');
const { createApplication } = require('../../src/server');

describe('todo application API', () => {
  let temporaryDirectory;
  let databasePath;
  let application;
  let client;

  beforeAll(async () => {
    temporaryDirectory = await fs.mkdtemp(path.join(os.tmpdir(), 'local-todos-'));
    databasePath = path.join(temporaryDirectory, 'todos.sqlite');
    application = await createApplication({ databasePath });
    client = request(application.app);
  });

  afterAll(async () => {
    if (application) await application.close();
    if (temporaryDirectory) {
      await fs.rm(temporaryDirectory, { recursive: true, force: true });
    }
  });

  test('serves the interface and health endpoint', async () => {
    await client.get('/').expect(200).expect('Content-Type', /html/);
    await client.get('/health').expect(200, { status: 'ok' });
  });

  test('creates, lists, and reads a todo with defaults', async () => {
    const created = await client.post('/api/todos')
      .send({ title: '  Plan today  ' })
      .expect(201);

    expect(created.body).toMatchObject({
      title: 'Plan today',
      description: '',
      priority: 'medium',
      completed: 0,
    });
    expect(Number.isInteger(created.body.id)).toBe(true);
    expect(Number.isNaN(Date.parse(created.body.created_at))).toBe(false);
    await client.get('/api/todos').expect(200).expect([created.body]);
    await client.get(`/api/todos/${created.body.id}`).expect(200, created.body);
  });

  test('updates fields and toggles completion', async () => {
    const created = await client.post('/api/todos')
      .send({ title: 'Update me' })
      .expect(201);

    const updated = await client.put(`/api/todos/${created.body.id}`)
      .send({
        title: 'Updated',
        description: 'New details',
        priority: 'high',
        completed: true,
      })
      .expect(200);
    expect(updated.body).toMatchObject({
      title: 'Updated',
      description: 'New details',
      priority: 'high',
      completed: 1,
    });

    await client.put(`/api/todos/${created.body.id}`)
      .send({ completed: false })
      .expect(200)
      .expect((response) => expect(response.body.completed).toBe(0));
  });

  test('filters active and completed todos', async () => {
    const active = await client.post('/api/todos').send({ title: 'Active item' }).expect(201);
    const completed = await client.post('/api/todos').send({ title: 'Finished item' }).expect(201);
    await client.put(`/api/todos/${completed.body.id}`).send({ completed: true }).expect(200);

    await client.get('/api/todos?status=active')
      .expect(200)
      .expect((response) => expect(response.body.map((todo) => todo.id)).toContain(active.body.id));
    await client.get('/api/todos?status=completed')
      .expect(200)
      .expect((response) => {
        expect(response.body.map((todo) => todo.id)).toContain(completed.body.id);
        expect(response.body.map((todo) => todo.id)).not.toContain(active.body.id);
      });
    await client.get('/api/todos?status=unknown').expect(400);
  });

  test('returns validation errors for invalid input and malformed JSON', async () => {
    await client.post('/api/todos').send({ title: '   ' }).expect(400);
    await client.post('/api/todos').send({ title: 'Valid', priority: 'urgent' }).expect(400);
    await client.post('/api/todos').send({ title: 'Valid', extra: true }).expect(400);
    await client.put('/api/todos/1').send({}).expect(400);
    await client.get('/api/todos/not-an-id').expect(400);

    await client.post('/api/todos')
      .set('Content-Type', 'application/json')
      .send('{"title":')
      .expect(400)
      .expect((response) => expect(response.body.error.code).toBe('INVALID_JSON'));
  });

  test('rejects request bodies larger than the configured limit', async () => {
    await client.post('/api/todos')
      .send({ title: 'Oversized', description: 'x'.repeat(17000) })
      .expect(413)
      .expect((response) => expect(response.body.error.code).toBe('PAYLOAD_TOO_LARGE'));
  });

  test('deletes a todo and returns 404 for missing records', async () => {
    const created = await client.post('/api/todos').send({ title: 'Remove me' }).expect(201);
    await client.delete(`/api/todos/${created.body.id}`).expect(204);
    await client.get(`/api/todos/${created.body.id}`).expect(404);
    await client.delete(`/api/todos/${created.body.id}`).expect(404);
  });

  test('persists todos after the database connection is reopened', async () => {
    const persistedPath = path.join(temporaryDirectory, 'persistent.sqlite');
    const first = await createApplication({ databasePath: persistedPath });
    const created = await request(first.app)
      .post('/api/todos')
      .send({ title: 'Survives restart' })
      .expect(201);
    await first.close();

    const reopened = await createApplication({ databasePath: persistedPath });
    try {
      await request(reopened.app).get(`/api/todos/${created.body.id}`)
        .expect(200)
        .expect((response) => expect(response.body.title).toBe('Survives restart'));
    } finally {
      await reopened.close();
    }
  });

  test('fails database initialization when its parent path is a file', async () => {
    const filePath = path.join(temporaryDirectory, 'not-a-directory');
    await fs.writeFile(filePath, 'occupied');
    await expect(createApplication({ databasePath: path.join(filePath, 'todos.sqlite') }))
      .rejects.toThrow();
  });
});
