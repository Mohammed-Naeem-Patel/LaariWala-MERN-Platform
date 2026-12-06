import express from 'express';
import {
  getVendors,
  getMyVendorProfile,
  updateMyVendorProfile,
  addMenuItem,
  toggleMenuItem,
  deleteMenuItem,
  getVendorById,
  updateVendorLocation, // 👈 Make sure this is imported
} from '../controllers/vendorController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// 1. Public catalog
router.get('/', getVendors);

// 2. Specific static vendor routes MUST go before /:id
router.get('/profile/me', protect, authorize('vendor'), getMyVendorProfile);
router.put('/profile/me', protect, authorize('vendor'), updateMyVendorProfile);

// 📍 Location route MUST be before /:id
router.put('/profile/location', protect, authorize('vendor'), updateVendorLocation);

// 3. Menu management routes (Vendor only)
router.post('/menu', protect, authorize('vendor'), addMenuItem);
router.put('/menu/:itemId/toggle', protect, authorize('vendor'), toggleMenuItem);
router.delete('/menu/:itemId', protect, authorize('vendor'), deleteMenuItem);

// 4. Parameterized route MUST go last
router.get('/:id', getVendorById);

export default router;