import { Router } from 'express';
import {
  getProducts, getProductById, createProduct,
  updateProduct, deleteProduct, getMyProducts
} from '../controllers/productsController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

router.get('/', getProducts);
router.get('/seller/mine', authenticate, authorize('seller', 'admin'), getMyProducts);
router.get('/:id', getProductById);
router.post('/', authenticate, authorize('seller', 'admin'), createProduct);
router.put('/:id', authenticate, authorize('seller', 'admin'), updateProduct);
router.delete('/:id', authenticate, authorize('seller', 'admin'), deleteProduct);

export default router;
