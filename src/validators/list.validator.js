// Query validation for paginated, sortable lists.
const { query } = require('express-validator');

function pageRules() {
  return [
    query('page')
      .optional()
      .isInt({ min: 1 }).withMessage('page must be a positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 }).withMessage('limit must be between 1 and 100'),
  ];
}

function sortRules(allowedColumns) {
  return [
    query('sort')
      .optional()
      .isIn(allowedColumns).withMessage(`sort must be one of: ${allowedColumns.join(', ')}`),
    query('order')
      .optional()
      .isIn(['asc', 'desc']).withMessage('order must be asc or desc'),
  ];
}

module.exports = { pageRules, sortRules };
