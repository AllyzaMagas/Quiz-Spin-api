// Translates between HTTP and the player service. No SQL, no business rules.
const playerService = require('../services/player.service');

async function createPlayer(req, res, next) {
  try {
    const player = await playerService.createPlayer(req.body);
    res.status(201).json(player);
  } catch (error) {
    next(error);
  }
}

async function listPlayers(req, res, next) {
  try {
    const players = await playerService.listPlayers();
    res.status(200).json(players);
  } catch (error) {
    next(error);
  }
}

async function listPlayersForTournament(req, res, next) {
  try {
    const players = await playerService.listPlayersForTournament(req.params.tournamentId);
    res.status(200).json(players);
  } catch (error) {
    next(error);
  }
}

async function getPlayer(req, res, next) {
  try {
    const player = await playerService.getPlayer(req.params.id);
    res.status(200).json(player);
  } catch (error) {
    next(error);
  }
}

async function updatePlayer(req, res, next) {
  try {
    const player = await playerService.updatePlayer(req.params.id, req.body);
    res.status(200).json(player);
  } catch (error) {
    next(error);
  }
}

async function deletePlayer(req, res, next) {
  try {
    await playerService.deletePlayer(req.params.id);
    res.status(204).end();
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createPlayer,
  listPlayers,
  listPlayersForTournament,
  getPlayer,
  updatePlayer,
  deletePlayer,
};
