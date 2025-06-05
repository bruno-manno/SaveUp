const express = require('express');
const router = express.Router();
const sugestaoIaController = require('../controllers/sugestaoIaController');
const auth = require('../middleware/authMiddleware');

// Protege todas as rotas de sugestões
router.use(auth);

router.get('/', sugestaoIaController.listarSugestoes);
router.post('/', sugestaoIaController.criarSugestao);
router.post('/generate', sugestaoIaController.gerarSugestoesDinamicas);

module.exports = router;
