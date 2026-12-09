// Validation rules for auth endpoints.
const { body } = require('express-validator');

const registerRules = [
  body('school_id')
    .notEmpty().withMessage('school_id is required')
    .isLength({ min: 1, max: 20 }).withMessage('school_id must be 1 to 20 characters'),
  body('full_name')
    .notEmpty().withMessage('full_name is required')
    .isLength({ min: 1, max: 100 }).withMessage('full_name must be 1 to 100 characters'),
  body('email')
    .notEmpty().withMessage('email is required')
    .isEmail().withMessage('email must be a valid email address'),
  body('password')
    .notEmpty().withMessage('password is required')
    .isLength({ min: 8 }).withMessage('password must be at least 8 characters'),
];

const loginRules = [
  body('school_id').notEmpty().withMessage('school_id is required'),
  body('password').notEmpty().withMessage('password is required'),
];

module.exports = { registerRules, loginRules };
