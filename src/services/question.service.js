// Business rules for the question bank. Knows nothing about HTTP.
const questionRepository = require('../repositories/question.repository');
const { toOffset, envelope } = require('../utils/paginate');
const { mapError } = require('../errors/constraint-map');

class QuestionError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function listQuestions({ page, limit, sort, order }) {
  const paging = toOffset({ page, limit });
  const { rows, total } = await questionRepository.findAll({
    offset: paging.offset,
    limit: paging.limit,
    sort,
    order,
  });
  return envelope(rows, total, paging);
}

async function getQuestion(id) {
  const question = await questionRepository.findById(Number(id));
  if (!question) {
    throw new QuestionError(404, 'QUESTION_NOT_FOUND', 'Question not found.');
  }
  return question;
}

async function createQuestion(data) {
  try {
    return await questionRepository.create(data);
  } catch (error) {
    const mapped = mapError(error, 'questions', error.fields || {});
    throw new QuestionError(mapped.status, mapped.code, mapped.message);
  }
}

async function updateQuestion(id, data) {
  try {
    const question = await questionRepository.updateById(Number(id), data);
    if (!question) {
      throw new QuestionError(404, 'QUESTION_NOT_FOUND', 'Question not found.');
    }
    return question;
  } catch (error) {
    if (error instanceof QuestionError) throw error;
    const mapped = mapError(error, 'questions', error.fields || {});
    throw new QuestionError(mapped.status, mapped.code, mapped.message);
  }
}

async function deleteQuestion(id) {
  const deleted = await questionRepository.destroyById(Number(id));
  if (!deleted) {
    throw new QuestionError(404, 'QUESTION_NOT_FOUND', 'Question not found.');
  }
}

module.exports = {
  listQuestions,
  getQuestion,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  QuestionError,
};
