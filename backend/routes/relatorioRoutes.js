const express = require('express');
const router = express.Router();
const controller = require('../controllers/relatorioController');
const auth = require('../middleware/authMiddleware');

// Main report endpoint that returns all data
router.get('/', auth, controller.gerarRelatorio);

// Individual endpoints for specific data
router.get('/por-tipo', auth, controller.gerarTotalPorTipo);
router.get('/tendencia-mensal', auth, controller.gerarTendenciaMensal);
router.get('/comparativo-anual', auth, controller.gerarComparativoAnual);

module.exports = router;