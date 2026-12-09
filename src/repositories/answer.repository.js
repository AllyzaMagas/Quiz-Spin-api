// The only door to the answers table.
const { Answer } = require('../models');

async function create(data) {
  return Answer.create(data);
}

async function findByPlayerAndQuestion(tournamentPlayerId, questionId) {
  return Answer.findOne({
    where: { tournament_player_id: tournamentPlayerId, question_id: questionId },
  });
}

async function countByPlayer(tournamentPlayerId) {
  return Answer.count({ where: { tournament_player_id: tournamentPlayerId } });
}

async function findAllForPlayer(tournamentPlayerId) {
  return Answer.findAll({
    where: { tournament_player_id: tournamentPlayerId },
    order: [['answered_at', 'ASC']],
  });
}

module.exports = { create, findByPlayerAndQuestion, countByPlayer, findAllForPlayer };
