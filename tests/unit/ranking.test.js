// Unit test for the scoring/ranking service with mocked repositories.
const { rankPlayers } = require('../../src/services/results.service');

jest.mock('../../src/repositories/results.repository', () => ({
  findFinishedGamePlayers: jest.fn(),
}));

describe('rankPlayers', () => {
  it('ranks completed players by score, equal scores share a rank', () => {
    const players = [
      { nickname: 'A', score: 90, completed: true },
      { nickname: 'B', score: 90, completed: true },
      { nickname: 'C', score: 80, completed: true },
      { nickname: 'D', score: 70, completed: false },
    ];
    const ranked = rankPlayers(players);
    expect(ranked[0].rank).toBe(1);
    expect(ranked[1].rank).toBe(1);
    expect(ranked[2].rank).toBe(3);
    expect(ranked[3].rank).toBeNull();
  });

  it('returns empty array for no players', () => {
    expect(rankPlayers([])).toEqual([]);
  });
});
