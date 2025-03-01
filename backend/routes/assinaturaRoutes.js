const express = require('express');
const router = express.Router();
const assinaturaController = require('../controllers/assinaturaController');

router.post('/', assinaturaController.criarAssinatura);
router.get('/', assinaturaController.listarAssinaturas);
router.put('/:id', assinaturaController.atualizarAssinatura);
router.delete('/:id', assinaturaController.deletarAssinatura);

module.exports = router;
