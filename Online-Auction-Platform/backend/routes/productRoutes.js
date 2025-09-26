import express from 'express';
import { createProduct, getProducts, getProductById } from '../controllers/productController.js';
import { placeBid, getBidsForProduct } from '../controllers/bidController.js';
import { protect, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(getProducts)
  .post(protect, requireRole('auctioneer'), createProduct);
router.route('/:id').get(getProductById);
router.route('/:id/bids').get(getBidsForProduct).post(placeBid);


export default router;
