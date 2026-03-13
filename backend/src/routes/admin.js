import { Router } from 'express';
import {
  getAdminStats, getUsers, updateUserStatus,
  deleteUser, getAllProducts, getAllOrders
} from '../controllers/adminController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

// All admin routes require authentication + admin role
router.use(authenticate, authorize('admin'));

router.get('/stats', getAdminStats);
router.get('/users', getUsers);
router.put('/users/:id/status', updateUserStatus);
router.delete('/users/:id', deleteUser);
router.get('/products', getAllProducts);
router.get('/orders', getAllOrders);

export default router;
