// Test helpers: app, supertest request, and a bearer() helper that logs in
// with the demo password and returns the Authorization header.
process.env.NODE_ENV = 'test';
require('dotenv').config({ quiet: true });

const app = require('../../src/app');
const request = require('supertest');

// The demo password every seeded account uses (set by the seeder).
const DEMO_PASSWORD = 'DemoPass123!';

// Logs in as schoolId and returns { 'Authorization': 'Bearer <token>' }.
async function bearer(schoolId) {
  const res = await request(app)
    .post('/api/v1/auth/login')
    .send({ school_id: schoolId, password: DEMO_PASSWORD });
  if (res.status !== 200 || !res.body.token) {
    throw new Error('Could not log in as ' + schoolId + ': ' + res.status + ' ' + res.text);
  }
  return { Authorization: 'Bearer ' + res.body.token };
}

module.exports = { app, request, bearer, DEMO_PASSWORD };
