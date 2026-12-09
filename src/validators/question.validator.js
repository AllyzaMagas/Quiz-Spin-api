// Validation rules for the question bank.
const { body, param } = require('express-validator');

const createQuestionRules = [
  body('tournament_id')
    .notEmpty().withMessage('tournament_id is required')
    .isInt({ min: 1 }).withMessage('tournament_id must be a positive integer'),
  body('text')
    .notEmpty().withMessage('text is required')
    .isLength({ min: 1, max: 1000 }).withMessage('text must be 1 to 1000 characters'),
  body('choices')
    .notEmpty().withMessage('choices is required')
    .custom((value) => Array.isArray(value) && value.length >= 2)
    .withMessage('choices must be an array with at least 2 items'),
  body('correct_answer')
    .notEmpty().withMessage('correct_answer is required')
    .isLength({ min: 1, max: 10 }).withMessage('correct_answer must be 1 to 10 characters'),
];

const updateQuestionRules = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),
  body('text')
    .optional()
    .isLength({ min: 1, max: 1000 }).withMessage('text must be 1 to 1000 characters'),
  body('choices')
    .optional()
    .custom((value) => value === undefined || (Array.isArray(value) && value.length >= 2))
    .withMessage('choices must be an array with at least 2 items'),
  body('correct_answer')
    .optional()
    .isLength({ min: 1, max: 10 }).withMessage('correct_answer must be 1 to 10 characters'),
];

const questionIdRules = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),
];

module.exports = { createQuestionRules, updateQuestionRules, questionIdRules };
