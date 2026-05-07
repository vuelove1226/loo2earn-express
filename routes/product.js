const { Router } = require('express');

const { getProducts } = require('../controllers/product');
const { createProduct } = require('../controllers/product');
const { updateProduct } = require('../controllers/product');
const { deleteProduct } = require('../controllers/product');
const authenticate = require('../middlewares/auth');

const router = Router();

router.get('/', authenticate, getProducts);
router.post('/', authenticate, createProduct);
router.put('/:id', authenticate, updateProduct);
router.delete('/:id', authenticate, deleteProduct);

module.exports = router;
