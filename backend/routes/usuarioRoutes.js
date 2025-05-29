const express = require('express');
const router = express.Router();
const usuarioController = require('../controllers/usuarioController');
const auth = require('../middleware/authMiddleware');

// Protege todas as rotas de usuário
router.use(auth);

router.post('/', usuarioController.criarUsuario);
router.get('/', usuarioController.listarUsuarios);
router.put('/:id', usuarioController.atualizarUsuario);
router.delete('/:id', usuarioController.deletarUsuario);

module.exports = router;
