// HTTP tests for CORS (Line L: allows listed origins, refuses others).
const { app, request } = require('../setup/helpers');

describe('CORS', () => {
  const allowedOrigin = 'http://localhost:5173';

  it('allows an origin listed in CORS_ORIGINS', async () => {
    const res = await request(app)
      .get('/api/v1/health')
      .set('Origin', allowedOrigin);
    expect(res.status).toBe(200);
    expect(res.headers['access-control-allow-origin']).toBe(allowedOrigin);
  });

  it('refuses an origin that is not listed', async () => {
    const res = await request(app)
      .get('/api/v1/health')
      .set('Origin', 'https://evil.example.com');
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('adds no CORS header for a non-browser request', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });
});
