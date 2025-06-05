const express = require('express');
const router = express.Router();
const logAssinaturaController = require('../controllers/logAssinaturaController');
const auth = require('../middleware/authMiddleware');

// Protege todas as rotas de logs
router.use(auth);

// Coloque a rota mais específica primeiro
router.get('/', logAssinaturaController.getAllAssinaturaLogs);
router.get('/:id_assinatura', logAssinaturaController.listarLogs);

module.exports = router;
