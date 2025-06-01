const express = require('express');
const router = express.Router();
const logAssinaturaController = require('../controllers/logAssinaturaController');
const auth = require('../middleware/authMiddleware');

// Protege todas as rotas de logs
router.use(auth);

router.get('/:id_assinatura', logAssinaturaController.listarLogs);

module.exports = router;
