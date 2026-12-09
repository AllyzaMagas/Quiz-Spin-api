// HTTP tests for the question bank.
const { app, request, bearer } = require('../setup/helpers');

let adminToken;

beforeAll(async () => {
  adminToken = await bearer('HOST001');
});

describe('GET /api/v1/questions (paginated, sortable)', () => {
  it('lists questions with an envelope', async () => {
    const res = await request(app).get('/api/v1/questions?page=1&limit=2');
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeLessThanOrEqual(2);
    expect(res.body.meta).toMatchObject({ page: 1, limit: 2 });
    expect(res.body.meta.total).toBeGreaterThanOrEqual(5);
    expect(res.body.meta.pages).toBeDefined();
  });

  it('rejects an invalid sort column with 400', async () => {
    const res = await request(app).get('/api/v1/questions?sort=nothing');
    expect(res.status).toBe(400);
  });
});

describe('POST /api/v1/questions (admin only)', () => {
  it('creates a question with a picture (201)', async () => {
    const res = await request(app)
      .post('/api/v1/questions')
      .set(adminToken)
      .field('tournament_id', '1')
      .field('text', 'What is 2+2?')
      .field('choices', JSON.stringify(['3', '4', '5', '6']))
      .field('correct_answer', '4')
      .attach('cover', Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64'), 'test.png');
    expect(res.status).toBe(201);
    expect(res.body.text).toBe('What is 2+2?');
    expect(res.body.cover).toBeDefined();
  });

  it('rejects a non-admin with 403', async () => {
    const playerToken = await bearer('2024001');
    const res = await request(app)
      .post('/api/v1/questions')
      .set(playerToken)
      .field('tournament_id', '1')
      .field('text', 'x')
      .field('choices', JSON.stringify(['a', 'b']))
      .field('correct_answer', 'a');
    expect(res.status).toBe(403);
  });

  it('rejects without auth with 401', async () => {
    const res = await request(app)
      .post('/api/v1/questions')
      .field('tournament_id', '1')
      .field('text', 'x')
      .field('choices', JSON.stringify(['a', 'b']))
      .field('correct_answer', 'a');
    expect(res.status).toBe(401);
  });

  it('rejects a wrong file type with 400', async () => {
    const res = await request(app)
      .post('/api/v1/questions')
      .set(adminToken)
      .field('tournament_id', '1')
      .field('text', 'x')
      .field('choices', JSON.stringify(['a', 'b']))
      .field('correct_answer', 'a')
      .attach('cover', Buffer.from('not an image'), 'test.txt');
    expect(res.status).toBe(400);
  });
});
