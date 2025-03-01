const express = require('express');
const router = express.Router();
const logAssinaturaController = require('../controllers/logAssinaturaController');

router.get('/:id_assinatura', logAssinaturaController.listarLogs);

module.exports = router;
