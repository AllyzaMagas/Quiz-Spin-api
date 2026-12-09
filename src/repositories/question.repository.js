// The only door to the questions table.
const { Question } = require('../models');

async function create(data) {
  return Question.create(data);
}

async function findAll({ offset, limit, sort, order }) {
  const options = {
    offset,
    limit,
    order: sort ? [[sort, order || 'asc']] : [['created_at', 'DESC']],
  };
  const [rows, total] = await Promise.all([
    Question.findAll(options),
    Question.count(),
  ]);
  return { rows, total };
}

async function findById(id) {
  return Question.findByPk(id);
}

async function updateById(id, data) {
  const question = await Question.findByPk(id);
  if (!question) return null;
  return question.update(data);
}

async function destroyById(id) {
  const question = await Question.findByPk(id);
  if (!question) return 0;
  await question.destroy();
  return 1;
}

module.exports = { create, findAll, findById, updateById, destroyById };
