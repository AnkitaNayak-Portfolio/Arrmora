import express from 'express';
import {
  getProducts,
  getFeaturedProducts,
  searchProducts,
  getProductBySlug,
  createProductReview,
} from '../controllers/productController.js';
import { protectCustomer } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getProducts);
router.get('/featured', getFeaturedProducts);
router.get('/search', searchProducts);
router.get('/:slug', getProductBySlug);
router.post('/:id/reviews', protectCustomer, createProductReview);

export default router;
