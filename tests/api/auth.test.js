// HTTP tests for auth endpoints.
const { app, request, bearer, DEMO_PASSWORD } = require('../setup/helpers');

describe('POST /api/v1/auth/register', () => {
  it('registers a new player (201, no password returned)', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        school_id: '2024020',
        full_name: 'Reg User',
        email: 'reg@example.com',
        password: 'Secret1234',
      });
    expect(res.status).toBe(201);
    expect(res.body.user_id).toBeDefined();
    expect(res.body.role).toBe('player');
    expect(res.body.password).toBeUndefined();
    expect(res.body.password_hash).toBeUndefined();
  });

  it('rejects a taken school id with 409', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        school_id: '2024001',
        full_name: 'Dup',
        email: 'dup@example.com',
        password: 'Secret1234',
      });
    expect(res.status).toBe(409);
  });

  it('rejects a weak password with 400', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        school_id: '2024021',
        full_name: 'Weak',
        email: 'weak@example.com',
        password: 'weak',
      });
    expect(res.status).toBe(400);
  });
});

describe('POST /api/v1/auth/login', () => {
  it('returns a token for valid credentials', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ school_id: 'HOST001', password: DEMO_PASSWORD });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.role).toBe('admin');
  });

  it('returns the same 401 for wrong password and unknown school id', async () => {
    const wrong = await request(app)
      .post('/api/v1/auth/login')
      .send({ school_id: 'HOST001', password: 'WrongPass123!' });
    const unknown = await request(app)
      .post('/api/v1/auth/login')
      .send({ school_id: 'NOSUCH', password: DEMO_PASSWORD });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
  });
});

describe('GET /api/v1/auth/me', () => {
  it('returns the account with a valid token (200)', async () => {
    const token = await bearer('HOST001');
    const res = await request(app).get('/api/v1/auth/me').set(token);
    expect(res.status).toBe(200);
    expect(res.body.school_id).toBe('HOST001');
  });

  it('returns 401 without a token', async () => {
    const res = await request(app).get('/api/v1/auth/me');
    expect(res.status).toBe(401);
  });

  it('returns 401 with a bad token', async () => {
    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', 'Bearer not-a-real-token');
    expect(res.status).toBe(401);
  });
});
