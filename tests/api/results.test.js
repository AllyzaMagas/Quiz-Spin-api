// HTTP tests for the Hub /results endpoint.
const { app, request } = require('../setup/helpers');

describe('GET /api/v1/results', () => {
  it('requires the Hub key (401 without it)', async () => {
    const res = await request(app).get('/api/v1/results');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBeDefined();
  });

  it('answers in the contract format with the key', async () => {
    const res = await request(app)
      .get('/api/v1/results')
      .set('X-Hub-Key', 'dev-hub-key');
    expect(res.status).toBe(200);
    expect(res.body.game).toBe('quiz-spin');
    expect(res.body.generated_at).toBeDefined();
    expect(Array.isArray(res.body.results)).toBe(true);
    expect(res.body.results.length).toBeGreaterThan(0);
    const game = res.body.results[0];
    expect(/^[1-9][0-9]{5}$/.test(game.session_code)).toBe(true);
    expect(game.ended_at).toBeDefined();
    expect(Array.isArray(game.players)).toBe(true);
    expect(game.players.length).toBeGreaterThan(0);
    game.players.forEach((p) => {
      expect(typeof p.school_id).toBe('string');
      expect(typeof p.nickname).toBe('string');
      expect(typeof p.score).toBe('number');
      expect(typeof p.completed).toBe('boolean');
    });
    expect(Array.isArray(game.podium)).toBe(true);
  });

  it('filters by ?since=', async () => {
    const future = await request(app)
      .get('/api/v1/results?since=2999-01-01T00:00:00Z')
      .set('X-Hub-Key', 'dev-hub-key');
    expect(future.status).toBe(200);
    expect(future.body.results).toEqual([]);
  });

  it('rejects a bad ?since= with 400', async () => {
    const res = await request(app)
      .get('/api/v1/results?since=not-a-date')
      .set('X-Hub-Key', 'dev-hub-key');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBeDefined();
  });
});
