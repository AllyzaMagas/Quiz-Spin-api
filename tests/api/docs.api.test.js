// API documentation tests (Week 15, Line M).
const { app, request } = require('../setup/helpers');
const fs = require('fs');
const path = require('path');
const yaml = require('yaml');
const pkg = require('../../package.json');

const spec = yaml.parse(
  fs.readFileSync(path.join(__dirname, '../../src/docs/openapi.yaml'), 'utf8')
);

describe('API documentation', () => {
  it('serves the OpenAPI JSON document', async () => {
    const res = await request(app).get('/api/v1/openapi.json');
    expect(res.status).toBe(200);
    expect(res.body.info.title).toBe('QuizSpin API');
    expect(res.body.openapi).toBe('3.0.3');
  });

  it('serves Swagger UI at /api/v1/docs/', async () => {
    const res = await request(app).get('/api/v1/docs/');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('text/html');
  });

  it('version matches package.json', () => {
    expect(spec.info.version).toBe(pkg.version);
  });

  it('has at least 15 documented operations', () => {
    let count = 0;
    for (const pathItem of Object.values(spec.paths)) {
      for (const method of Object.keys(pathItem)) {
        if (['get','post','put','patch','delete','head','options'].includes(method)) {
          count += 1;
        }
      }
    }
    expect(count).toBeGreaterThanOrEqual(15);
  });

  it('every operation has a summary and at least one response', () => {
    for (const [path, pathItem] of Object.entries(spec.paths)) {
      for (const [method, op] of Object.entries(pathItem)) {
        if (!['get','post','put','patch','delete','head','options'].includes(method)) continue;
        expect(op.summary).toBeDefined();
        expect(op.responses).toBeDefined();
        expect(Object.keys(op.responses).length).toBeGreaterThanOrEqual(1);
      }
    }
  });
});
