// Auth endpoints: register, login, and the current account.
const { Router } = require('express');
const { registerRules, loginRules } = require('../validators/auth.validator');
const { validate } = require('../middlewares/validate');
const currentUser = require('../middlewares/current-user');
const requireUser = require('../middlewares/require-user');
const controller = require('../controllers/auth.controller');

const router = Router();

router.post('/register', registerRules, validate, controller.register);
router.post('/login', loginRules, validate, controller.login);
router.get('/me', currentUser, requireUser(), controller.getMe);

module.exports = router;
