const express = require('express');
const router = express.Router();
const configuracaoController = require('../controllers/configuracaoController');

router.get('/', configuracaoController.listarConfiguracoes);
router.post('/', configuracaoController.atualizarConfiguracao);

module.exports = router;
