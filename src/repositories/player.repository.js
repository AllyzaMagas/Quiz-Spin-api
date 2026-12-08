// The only door to the tournament_players table (seats in a game).
const { TournamentPlayer } = require('../models');

async function create(data) {
  return TournamentPlayer.create(data);
}

async function findAll() {
  return TournamentPlayer.findAll({ order: [['joined_at', 'ASC']] });
}

async function findById(id) {
  return TournamentPlayer.findByPk(id);
}

async function findByTournament(tournamentId) {
  return TournamentPlayer.findAll({
    where: { tournament_id: tournamentId },
    order: [['score', 'DESC'], ['nickname', 'ASC']],
  });
}

async function updateById(id, data) {
  const player = await TournamentPlayer.findByPk(id);
  if (!player) return null;
  return player.update(data);
}

async function destroyById(id) {
  const player = await TournamentPlayer.findByPk(id);
  if (!player) return 0;
  await player.destroy();
  return 1;
}

module.exports = { create, findAll, findById, findByTournament, updateById, destroyById };
