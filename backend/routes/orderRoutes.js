import express from 'express';
import {
  createOrder,
  getMyOrders,
  getVendorOrders,
  updateOrderStatus,
} from '../controllers/orderController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// 1. Static Foodie & Vendor Routes FIRST
router.post('/', protect, authorize('foodie'), createOrder);
router.get('/me', protect, authorize('foodie'), getMyOrders);
router.get('/vendor', protect, authorize('vendor'), getVendorOrders);

// 2. Dynamic ID Routes LAST
router.put('/:id/status', protect, authorize('vendor'), updateOrderStatus);

export default router;