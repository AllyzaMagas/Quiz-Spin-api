// Validation rules for players (seats) in a game.
const { body, param } = require('express-validator');

const createPlayerRules = [
  body('tournament_id')
    .notEmpty().withMessage('tournament_id is required')
    .isInt({ min: 1 }).withMessage('tournament_id must be a positive integer'),
  body('user_id')
    .notEmpty().withMessage('user_id is required')
    .isInt({ min: 1 }).withMessage('user_id must be a positive integer'),
  body('nickname')
    .notEmpty().withMessage('nickname is required')
    .isLength({ min: 1, max: 50 }).withMessage('nickname must be 1 to 50 characters'),
];

const updatePlayerRules = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),
  body('nickname')
    .optional()
    .isLength({ min: 1, max: 50 }).withMessage('nickname must be 1 to 50 characters'),
  body('score')
    .optional()
    .isInt({ min: 0 }).withMessage('score must be a non-negative integer'),
  body('completed')
    .optional()
    .isBoolean().withMessage('completed must be true or false'),
];

const playerIdRules = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),
];

module.exports = { createPlayerRules, updatePlayerRules, playerIdRules };
