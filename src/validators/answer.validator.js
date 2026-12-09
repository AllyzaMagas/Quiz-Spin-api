// Validation rules for submitting answers during gameplay.
const { body } = require('express-validator');

const submitAnswerRules = [
  body('tournament_player_id')
    .notEmpty().withMessage('tournament_player_id is required')
    .isInt({ min: 1 }).withMessage('tournament_player_id must be a positive integer'),
  body('question_id')
    .notEmpty().withMessage('question_id is required')
    .isInt({ min: 1 }).withMessage('question_id must be a positive integer'),
  body('answer')
    .notEmpty().withMessage('answer is required')
    .isLength({ min: 1, max: 10 }).withMessage('answer must be 1 to 10 characters'),
];

module.exports = { submitAnswerRules };
