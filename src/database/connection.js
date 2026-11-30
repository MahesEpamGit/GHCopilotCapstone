const fs = require('node:fs/promises');
const path = require('node:path');
const sqlite3 = require('sqlite3');

function openSqlite(filePath) {
  return new Promise((resolve, reject) => {
    const database = new sqlite3.Database(filePath, (error) => {
      if (error) reject(error);
      else resolve(database);
    });
  });
}

function execute(database, sql, parameters = []) {
  return new Promise((resolve, reject) => {
    database.run(sql, parameters, function onComplete(error) {
      if (error) reject(error);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
}

function fetchOne(database, sql, parameters = []) {
  return new Promise((resolve, reject) => {
    database.get(sql, parameters, (error, row) => {
      if (error) reject(error);
      else resolve(row);
    });
  });
}

function fetchAll(database, sql, parameters = []) {
  return new Promise((resolve, reject) => {
    database.all(sql, parameters, (error, rows) => {
      if (error) reject(error);
      else resolve(rows);
    });
  });
}

function closeDatabase(database) {
  return new Promise((resolve, reject) => {
    database.close((error) => {
      if (error) reject(error);
      else resolve();
    });
  });
}

async function createDatabase(filePath) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  const database = await openSqlite(filePath);

  try {
    const schema = await fs.readFile(path.join(__dirname, 'schema.sql'), 'utf8');
    await new Promise((resolve, reject) => {
      database.exec(schema, (error) => {
        if (error) reject(error);
        else resolve();
      });
    });
  } catch (error) {
    await closeDatabase(database);
    throw error;
  }

  return {
    all: (sql, parameters) => fetchAll(database, sql, parameters),
    close: () => closeDatabase(database),
    get: (sql, parameters) => fetchOne(database, sql, parameters),
    run: (sql, parameters) => execute(database, sql, parameters),
  };
}

module.exports = { createDatabase };
