import { Router } from 'express';
import {
  placeOrder, getMyOrders, getOrderById,
  updateOrderStatus, getSellerOrders, getPaymentMethods
} from '../controllers/ordersController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

// Public route — no auth needed to see payment methods
router.get('/payment-methods', getPaymentMethods);

router.use(authenticate);

router.post('/', placeOrder);
router.get('/', getMyOrders);
router.get('/seller/incoming', authorize('seller', 'admin'), getSellerOrders);
router.get('/:id', getOrderById);
router.put('/:id/status', authorize('seller', 'admin'), updateOrderStatus);

export default router;
