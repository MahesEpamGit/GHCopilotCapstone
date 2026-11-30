require('dotenv').config();

const path = require('node:path');
const express = require('express');
const { getDatabasePath } = require('./config/database');
const { createDatabase } = require('./database/connection');
const { ApiError, createTodoRouter } = require('./api/routes/todos');

async function createApplication(options = {}) {
  const databasePath = options.databasePath || getDatabasePath();
  const database = await createDatabase(databasePath);
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));
  app.use('/api/todos', createTodoRouter(database));
  app.get('/health', (request, response) => response.json({ status: 'ok' }));
  app.use(express.static(path.join(__dirname, 'public')));
  app.use((request, response, next) => {
    next(new ApiError(404, 'NOT_FOUND', 'Resource was not found.'));
  });
  app.use((error, request, response, next) => {
    if (response.headersSent) return next(error);

    const status = error.type === 'entity.parse.failed'
      ? 400
      : error.status || (error.type === 'entity.too.large' ? 413 : 500);
    const code = error.code
      || (error.type === 'entity.parse.failed' ? 'INVALID_JSON' : null)
      || (status === 413 ? 'PAYLOAD_TOO_LARGE' : 'INTERNAL_ERROR');
    const message = status === 500
      ? 'An unexpected error occurred.'
      : error.type === 'entity.parse.failed'
        ? 'Request body must contain valid JSON.'
        : (error.message || 'Request could not be processed.');
    if (status === 500) console.error(error);
    response.status(status).json({ error: { code, message } });
  });

  return {
    app,
    close: () => database.close(),
    database,
  };
}

async function startServer() {
  const application = await createApplication();
  let server;
  let port;
  let host;

  try {
    port = Number(process.env.PORT || 3000);
    host = process.env.HOST || '127.0.0.1';
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      throw new Error('PORT must be an integer between 1 and 65535.');
    }

    server = application.app.listen(port, host);
    await new Promise((resolve, reject) => {
      server.once('listening', resolve);
      server.once('error', reject);
    });
  } catch (error) {
    await application.close();
    throw error;
  }

  console.log(`Todo app listening on http://${host}:${port}`);
  let shuttingDown = false;
  const shutdown = () => {
    if (shuttingDown) return;
    shuttingDown = true;
    server.close(async (error) => {
      try {
        await application.close();
        if (error) throw error;
        process.exitCode = 0;
      } catch (closeError) {
        console.error('Failed to shut down cleanly:', closeError);
        process.exitCode = 1;
      }
    });
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);

  return { application, server };
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error('Failed to start todo app:', error);
    process.exitCode = 1;
  });
}

module.exports = { createApplication, startServer };
