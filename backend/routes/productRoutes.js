const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');

const { protect } = require('../middleware/authMiddleware');

// /api/products
router.route('/')
  .get(protect, getProducts)
  .post(protect, createProduct);

// /api/products/:slugId
router.route('/:slugId')
  .get(getProductBySlug) // Public access for landing page
  .put(protect, updateProduct)
  .delete(protect, deleteProduct);

module.exports = router;
