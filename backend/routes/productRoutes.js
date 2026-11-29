const express = require('express');
const {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');
const { requireAuth } = require('../middleware/authMiddleware');
const { requireBodyFields } = require('../middleware/validateRequest');

const router = express.Router();

router.use(requireAuth);

router.get('/', getProducts);
router.post('/', requireBodyFields(['productName', 'sellingPrice', 'purchaseCost']), createProduct);
router.put('/:id', updateProduct);
router.delete('/:id', deleteProduct);

module.exports = router;
