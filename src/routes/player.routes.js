// Player (seat) CRUD within a game.
const { Router } = require('express');
const {
  createPlayerRules,
  updatePlayerRules,
  playerIdRules,
} = require('../validators/player.validator');
const { validate } = require('../middlewares/validate');
const controller = require('../controllers/player.controller');

const router = Router();

router.post('/', createPlayerRules, validate, controller.createPlayer);
router.get('/', controller.listPlayers);
router.get('/tournament/:tournamentId', controller.listPlayersForTournament);
router.get('/:id', playerIdRules, validate, controller.getPlayer);
router.patch('/:id', updatePlayerRules, validate, controller.updatePlayer);
router.delete('/:id', playerIdRules, validate, controller.deletePlayer);

module.exports = router;
