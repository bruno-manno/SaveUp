const express = require('express');
const router = express.Router();
const controller = require('../controllers/relatorioController');
const auth = require('../middleware/authMiddleware');

router.get('/', auth, controller.gerarRelatorio);

module.exports = router;