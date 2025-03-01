const express = require('express');
const router = express.Router();
const notificacaoController = require('../controllers/notificacaoController');

router.post('/', notificacaoController.criarNotificacao);
router.get('/', notificacaoController.listarNotificacoes);
router.put('/:id', notificacaoController.atualizarNotificacao);
router.delete('/:id', notificacaoController.deletarNotificacao);

module.exports = router;
