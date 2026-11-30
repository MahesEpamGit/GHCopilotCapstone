const path = require('node:path');

function getDatabasePath(configuredPath = process.env.DATABASE_PATH) {
  if (!configuredPath) {
    return path.resolve(process.cwd(), 'data', 'database.sqlite');
  }

  return path.resolve(process.cwd(), configuredPath);
}

module.exports = { getDatabasePath };
