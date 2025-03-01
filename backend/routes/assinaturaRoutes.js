const express = require('express');
const router = express.Router();
const assinaturaController = require('../controllers/assinaturaController');

router.post('/', assinaturaController.criarAssinatura);
router.get('/', assinaturaController.listarAssinaturas);

module.exports = router;
