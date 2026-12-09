// Rebuilds the test database before every test run.
// Runs with NODE_ENV=test so it targets <DB_NAME>_test.
process.env.NODE_ENV = 'test';
require('dotenv').config({ quiet: true });

const { execSync } = require('child_process');
const { Sequelize } = require('sequelize');

const env = require('../../src/config/env');

async function main() {
  // Connect to the default postgres database to create/drop the test database.
  const admin = new Sequelize(
    'postgres',
    env.db.user,
    env.db.password,
    { host: env.db.host, port: env.db.port, dialect: 'postgres', logging: false }
  );

  try {
    await admin.query(`DROP DATABASE IF EXISTS "${env.db.name}"`);
    await admin.query(`CREATE DATABASE "${env.db.name}"`);
    console.log(`Test database ${env.db.name} created.`);
  } finally {
    await admin.close();
  }

  // Run migrations and seeds against the test database.
  execSync('npx sequelize-cli db:migrate', { stdio: 'inherit', env: process.env });
  execSync('npx sequelize-cli db:seed:all', { stdio: 'inherit', env: process.env });
  console.log('Test database migrated and seeded.');
}

module.exports = main;
