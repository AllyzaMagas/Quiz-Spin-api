// Gameplay: players submit answers; the server scores them.
const { Router } = require('express');
const { submitAnswerRules } = require('../validators/answer.validator');
const { validate } = require('../middlewares/validate');
const currentUser = require('../middlewares/current-user');
const controller = require('../controllers/answer.controller');

const router = Router();

router.post(
  '/',
  currentUser,
  submitAnswerRules,
  validate,
  controller.submitAnswer
);

router.get(
  '/player/:tournamentPlayerId',
  currentUser,
  controller.listAnswersForPlayer
);

module.exports = router;
