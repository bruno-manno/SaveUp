const express = require('express');
const router = express.Router();
const notificacaoController = require('../controllers/notificacaoController');

router.post('/', notificacaoController.criarNotificacao);
router.get('/', notificacaoController.listarNotificacoes);

module.exports = router;
