// Question bank: CRUD + paginated list + picture upload.
const { Router } = require('express');
const {
  createQuestionRules,
  updateQuestionRules,
  questionIdRules,
} = require('../validators/question.validator');
const {
  pageRules,
  sortRules,
} = require('../validators/list.validator');
const { validate } = require('../middlewares/validate');
const { upload, parseJsonFields } = require('../middlewares/upload-cover');
const currentUser = require('../middlewares/current-user');
const requireUser = require('../middlewares/require-user');
const controller = require('../controllers/question.controller');

const ALLOWED_SORT = ['created_at', 'text'];

const router = Router();

router.get(
  '/',
  pageRules(),
  sortRules(ALLOWED_SORT),
  validate,
  controller.listQuestions
);

router.post(
  '/',
  currentUser,
  requireUser('admin'),
  upload.single('cover'),
  parseJsonFields(['choices']),
  createQuestionRules,
  validate,
  controller.createQuestion
);

router.get('/:id', questionIdRules, validate, controller.getQuestion);

router.patch(
  '/:id',
  currentUser,
  requireUser('admin'),
  upload.single('cover'),
  parseJsonFields(['choices']),
  updateQuestionRules,
  validate,
  controller.updateQuestion
);

router.delete(
  '/:id',
  currentUser,
  requireUser('admin'),
  questionIdRules,
  validate,
  controller.deleteQuestion
);

module.exports = router;
