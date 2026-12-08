// Validation rules for game sessions. Returns an array of express-validator
// check() middlewares; the route calls validationResult() after them.
const { body, param } = require('express-validator');

const createSessionRules = [
  body('tournament_id')
    .notEmpty().withMessage('tournament_id is required')
    .isInt({ min: 1 }).withMessage('tournament_id must be a positive integer'),
  body('session_code')
    .notEmpty().withMessage('session_code is required')
    .isLength({ min: 6, max: 6 }).withMessage('session_code must be exactly 6 characters')
    .isAlphanumeric().withMessage('session_code must be alphanumeric'),
  body('status')
    .optional()
    .isIn(['waiting', 'active', 'completed']).withMessage('status must be waiting, active or completed'),
];

const updateSessionRules = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),
  body('status')
    .optional()
    .isIn(['waiting', 'active', 'completed']).withMessage('status must be waiting, active or completed'),
  body('ended_at')
    .optional()
    .isISO8601().withMessage('ended_at must be a date and time'),
];

const sessionIdRules = [
  param('id').isInt({ min: 1 }).withMessage('id must be a positive integer'),
];

module.exports = { createSessionRules, updateSessionRules, sessionIdRules };
