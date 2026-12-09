// The single place that maps URLs to route files.
const { Router } = require('express');

const router = Router();

// Hub Contract endpoints
router.use('/health', require('./health.routes'));
router.use('/game-info', require('./game-info.routes'));
router.use('/results', require('./results.routes'));

// Week 15 (M5): API documentation (OpenAPI + Swagger UI).
router.use(require('./docs.routes'));

// Week 13 (M3): gameplay - players answer questions, server scores.
router.use('/answers', require('./answer.routes'));

// Week 13 (M2): question bank (CRUD, pagination, picture upload).
router.use('/questions', require('./question.routes'));

// Week 12 (M1): accounts, passwords, tokens (auth).
router.use('/auth', require('./auth.routes'));

// Week 11: CRUD modules for the game (sessions and players).
router.use('/sessions', require('./session.routes'));
router.use('/players', require('./player.routes'));

module.exports = router;
