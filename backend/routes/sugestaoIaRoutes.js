const express = require('express');
const router = express.Router();
const sugestaoIaController = require('../controllers/sugestaoIaController');

router.post('/', sugestaoIaController.criarSugestao);
router.get('/:id_usuario', sugestaoIaController.listarSugestoes);

module.exports = router;
