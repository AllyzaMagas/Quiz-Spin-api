// Business rules for players (seats) in a game. Knows nothing about HTTP.
const playerRepository = require('../repositories/player.repository');
const { mapError } = require('../errors/constraint-map');

class PlayerError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function createPlayer(data) {
  try {
    return await playerRepository.create(data);
  } catch (error) {
    const mapped = mapError(error, 'tournament_players', error.fields || {});
    throw new PlayerError(mapped.status, mapped.code, mapped.message);
  }
}

async function listPlayers() {
  return playerRepository.findAll();
}

async function listPlayersForTournament(tournamentId) {
  return playerRepository.findByTournament(Number(tournamentId));
}

async function getPlayer(id) {
  const player = await playerRepository.findById(Number(id));
  if (!player) {
    throw new PlayerError(404, 'PLAYER_NOT_FOUND', 'Player not found.');
  }
  return player;
}

async function updatePlayer(id, data) {
  try {
    const player = await playerRepository.updateById(Number(id), data);
    if (!player) {
      throw new PlayerError(404, 'PLAYER_NOT_FOUND', 'Player not found.');
    }
    return player;
  } catch (error) {
    if (error instanceof PlayerError) throw error;
    const mapped = mapError(error, 'tournament_players', error.fields || {});
    throw new PlayerError(mapped.status, mapped.code, mapped.message);
  }
}

async function deletePlayer(id) {
  const deleted = await playerRepository.destroyById(Number(id));
  if (!deleted) {
    throw new PlayerError(404, 'PLAYER_NOT_FOUND', 'Player not found.');
  }
}

module.exports = {
  createPlayer,
  listPlayers,
  listPlayersForTournament,
  getPlayer,
  updatePlayer,
  deletePlayer,
  PlayerError,
};
