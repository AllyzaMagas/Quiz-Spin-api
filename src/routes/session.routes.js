// Game session CRUD.
const { Router } = require('express');
const {
  createSessionRules,
  updateSessionRules,
  sessionIdRules,
} = require('../validators/session.validator');
const { validate } = require('../middlewares/validate');
const controller = require('../controllers/session.controller');

const router = Router();

router.post('/', createSessionRules, validate, controller.createSession);
router.get('/', controller.listSessions);
router.get('/:id', sessionIdRules, validate, controller.getSession);
router.patch('/:id', updateSessionRules, validate, controller.updateSession);
router.delete('/:id', sessionIdRules, validate, controller.deleteSession);

module.exports = router;
