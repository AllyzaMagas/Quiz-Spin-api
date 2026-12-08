// Runs after express-validator check() middlewares. If any rule failed,
// answers 400 in the standard error shape. Otherwise calls next().
const { validationResult } = require('express-validator');

function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const first = errors.array()[0];
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: first.msg || 'Invalid request.',
      },
    });
  }
  next();
}

module.exports = { validate };
