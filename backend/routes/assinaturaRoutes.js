const express = require('express');
const router = express.Router();
const controller = require('../controllers/assinaturaController');
const auth = require('../middleware/authMiddleware');

router.use(auth);
router.get('/', controller.getAll);
router.get('/notifications/banner', controller.getAssinaturasParaBanner);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.delete('/:id', controller.remove);

module.exports = router;
