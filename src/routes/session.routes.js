// Game session CRUD.
const { Router } = require('express');
const {
  createSessionRules,
  updateSessionRules,
  sessionIdRules,
} = require('../validators/session.validator');
const { validate } = require('../middlewares/validate');
const currentUser = require('../middlewares/current-user');
const requireUser = require('../middlewares/require-user');
const controller = require('../controllers/session.controller');

const router = Router();

router.post('/', createSessionRules, validate, controller.createSession);
router.get('/', controller.listSessions);
router.get('/:id', sessionIdRules, validate, controller.getSession);
router.patch('/:id', updateSessionRules, validate, controller.updateSession);
router.delete('/:id', sessionIdRules, validate, controller.deleteSession);
router.post('/:id/start', currentUser, requireUser('admin'), sessionIdRules, validate, controller.startSession);
router.post('/:id/close', currentUser, requireUser('admin'), sessionIdRules, validate, controller.closeSession);

module.exports = router;
