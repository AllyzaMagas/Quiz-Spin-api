// The only door to the tournament_sessions table.
const { TournamentSession } = require('../models');

async function create(data) {
  return TournamentSession.create(data);
}

async function findAll() {
  return TournamentSession.findAll({ order: [['created_at', 'DESC']] });
}

async function findById(id) {
  return TournamentSession.findByPk(id);
}

async function updateById(id, data) {
  const session = await TournamentSession.findByPk(id);
  if (!session) return null;
  return session.update(data);
}

async function destroyById(id) {
  const session = await TournamentSession.findByPk(id);
  if (!session) return 0;
  await session.destroy();
  return 1;
}

module.exports = { create, findAll, findById, updateById, destroyById };
