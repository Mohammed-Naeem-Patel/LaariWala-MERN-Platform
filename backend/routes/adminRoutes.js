import express from 'express';
import {
  getAdminStats,
  getAllFoodies,
  deleteUserAdmin,
  getAllVendorsAdmin,
  deleteVendorAdmin, // <-- Make sure this is imported
  toggleVendorAdminStatus,
  getCategories,
  createCategory,
  deleteCategory,
  getAllOrdersAdmin,
} from '../controllers/adminController.js';
import { protect } from '../middleware/authMiddleware.js';
import { admin } from '../middleware/adminMiddleware.js';

const router = express.Router();

router.use(protect, admin);

router.get('/stats', getAdminStats);
router.get('/foodies', getAllFoodies);
router.delete('/users/:id', deleteUserAdmin);
router.get('/vendors', getAllVendorsAdmin);
router.delete('/vendors/:id', deleteVendorAdmin); // <-- Add this missing route
router.put('/vendors/:id/toggle-status', toggleVendorAdminStatus);
router.get('/categories', getCategories);
router.post('/categories', createCategory);
router.delete('/categories/:id', deleteCategory);
router.get('/orders', getAllOrdersAdmin);

export default router;