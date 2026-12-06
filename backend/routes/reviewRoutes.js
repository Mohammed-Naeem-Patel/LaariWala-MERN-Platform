import express from 'express';
import { 
  createReview, 
  getVendorReviews, 
  getGlobalAverageRating, 
  getRecentReviews 
} from '../controllers/reviewController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, createReview);
router.get('/stats/average', getGlobalAverageRating);
router.get('/recent', getRecentReviews); // 👈 Now correctly imported and mapped
router.get('/vendor/:vendorId', getVendorReviews);

export default router;