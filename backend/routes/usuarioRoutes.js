const express = require('express');
const router = express.Router();
const usuarioController = require('../controllers/usuarioController');
const auth = require('../middleware/authMiddleware');

// Rotas para configurações de notificação
router.get('/settings/notifications', auth, usuarioController.getNotificationSettings);
router.put('/settings/notifications', auth, usuarioController.updateNotificationSettings);

// Rotas existentes para CRUD de usuários (provavelmente apenas para admin)
router.post('/', auth, usuarioController.criarUsuario); // Requer permissão de admin
router.get('/', auth, usuarioController.listarUsuarios); // Requer permissão de admin
router.put('/:id', auth, usuarioController.atualizarUsuario); // Permite atualizar o próprio ou se for admin, qualquer usuário
router.delete('/:id', auth, usuarioController.deletarUsuario); // Requer permissão de admin

module.exports = router;
