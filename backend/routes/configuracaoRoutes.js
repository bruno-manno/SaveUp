const express = require('express');
const router = express.Router();
const configuracaoController = require('../controllers/configuracaoController');
const auth = require('../middleware/authMiddleware');

// Protege todas as rotas de configurações
router.use(auth);

router.get('/', configuracaoController.listarConfiguracoes);
router.post('/', configuracaoController.atualizarConfiguracao);

module.exports = router;
