const express = require('express');
const router = express.Router();
const controller = require('../controller/produkController');
const validasiProduk = require('../middleware/validasiProduk');
const auth = require('../middleware/auth');

router.get('/', controller.getAll);
router.get('/:id', controller.getOne);
router.post('/', validasiProduk, controller.create);
router.put('/:id', controller.update);
router.delete('/:id', auth, controller.remove);

module.exports = router;