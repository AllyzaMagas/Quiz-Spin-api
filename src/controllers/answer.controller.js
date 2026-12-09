// Translates between HTTP and the answer service. No SQL, no business rules.
const answerService = require('../services/answer.service');

async function submitAnswer(req, res, next) {
  try {
    const result = await answerService.submitAnswer(req.body);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

async function listAnswersForPlayer(req, res, next) {
  try {
    const answers = await answerService.listAnswersForPlayer(
      Number(req.params.tournamentPlayerId));
    res.status(200).json(answers);
  } catch (error) {
    next(error);
  }
}

module.exports = { submitAnswer, listAnswersForPlayer };
