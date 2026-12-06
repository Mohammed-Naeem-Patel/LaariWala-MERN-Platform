import Review from '../models/Review.js';
import Vendor from '../models/Vendor.js';
import Order from '../models/Order.js';

// @desc    Add a review for a completed order
// @route   POST /api/reviews
// @access  Private (Foodie)
export const createReview = async (req, res) => {
  try {
    const { orderId, rating, comment } = req.body;

    if (!orderId || !rating) {
      return res.status(400).json({ message: 'Order ID and rating are required' });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to review this order' });
    }

    if (order.status !== 'Completed') {
      return res.status(400).json({ message: 'You can only review completed orders' });
    }

    // Check if review already exists for this order
    const existingReview = await Review.findOne({ order: orderId });
    if (existingReview) {
      return res.status(400).json({ message: 'You have already reviewed this order' });
    }

    const review = await Review.create({
      user: req.user._id,
      vendor: order.vendor,
      order: orderId,
      rating: Number(rating),
      comment: comment || '',
    });

    // Recalculate Vendor Average Rating
    const vendorReviews = await Review.find({ vendor: order.vendor });
    const avgRating = (
      vendorReviews.reduce((sum, item) => sum + item.rating, 0) / vendorReviews.length
    ).toFixed(1);

    await Vendor.findByIdAndUpdate(order.vendor, { rating: Number(avgRating) });

    // ✅ Broadcast new review live via Socket.io for the Home page ticker
    const populatedReview = await Review.findById(review._id).populate('user', 'name');
    if (req.io) {
      req.io.emit('new_review_posted', populatedReview);
    }

    res.status(201).json(review);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get reviews for a specific vendor
// @route   GET /api/reviews/vendor/:vendorId
// @access  Public
export const getVendorReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ vendor: req.params.vendorId })
      .populate('user', 'name')
      .sort({ createdAt: -1 });

    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get global average rating across all reviews
// @route   GET /api/reviews/stats/average
// @access  Public
export const getGlobalAverageRating = async (req, res) => {
  try {
    const reviews = await Review.find({});
    if (reviews.length === 0) {
      return res.json({ averageRating: '4.8' }); // Default if no reviews yet
    }
    const totalRating = reviews.reduce((sum, item) => sum + item.rating, 0);
    const avg = (totalRating / reviews.length).toFixed(1);
    res.json({ averageRating: avg });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get recent reviews for live ticker
// @route   GET /api/reviews/recent
// @access  Public
export const getRecentReviews = async (req, res) => {
  try {
    const reviews = await Review.find({})
      .populate('user', 'name')
      .populate('vendor', 'laariName')
      .sort({ createdAt: -1 })
      .limit(5);
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};