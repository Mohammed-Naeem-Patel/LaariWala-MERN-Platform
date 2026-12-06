import Order from '../models/Order.js';
import Vendor from '../models/Vendor.js';

// @desc    Create new order
// @route   POST /api/orders
// @access  Private (Foodie)
export const createOrder = async (req, res) => {
  try {
    const {
      vendorId,
      items,
      totalAmount,
      paymentMethod,
      orderType,
      addOns,
      specialInstructions,
    } = req.body;

    if (!vendorId) {
      return res.status(400).json({ message: 'Vendor ID is required' });
    }

    const vendorExists = await Vendor.findById(vendorId);
    if (!vendorExists) {
      return res.status(404).json({ message: 'Selected vendor does not exist' });
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'No items in order' });
    }

    const formattedPaymentMethod = paymentMethod?.toUpperCase() === 'ONLINE' ? 'Online' : 'COD';
    const formattedOrderType = orderType === 'Parcel' ? 'Parcel' : 'Eat Now';

    const order = new Order({
      user: req.user._id,
      vendor: vendorId,
      items,
      totalAmount,
      orderType: formattedOrderType,
      addOns: Array.isArray(addOns) ? addOns : [],
      specialInstructions: specialInstructions ? specialInstructions.trim() : '',
      paymentMethod: formattedPaymentMethod,
      paymentStatus: formattedPaymentMethod === 'COD' ? 'Pending' : 'Completed',
    });

    const createdOrder = await order.save();

    // Populate user info so vendor sees customer name & instructions immediately via socket
    const populatedOrder = await Order.findById(createdOrder._id).populate('user', 'name phone');

    if (req.io) {
      req.io.to(vendorId.toString()).emit('new_order_received', populatedOrder);
    }

    res.status(201).json(createdOrder);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc    Get logged in user's orders
// @route   GET /api/orders/me
// @access  Private (Foodie)
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate('vendor', 'laariName address category image')
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc    Get all orders for the logged-in vendor
// @route   GET /api/orders/vendor
// @access  Private (Vendor)
export const getVendorOrders = async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ user: req.user._id });
    if (!vendor) {
      return res.status(404).json({ message: 'Vendor profile not found' });
    }

    const orders = await Order.find({ vendor: vendor._id })
      .populate('user', 'name phone')
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc    Update order status (Locked after Completed/Cancelled + Separate Cash & Online credit)
// @route   PUT /api/orders/:id/status
// @access  Private (Vendor)
export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Pending', 'Accepted', 'Preparing', 'Ready', 'Completed', 'Cancelled'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const vendor = await Vendor.findOne({ user: req.user._id });
    if (!vendor || order.vendor.toString() !== vendor._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this order' });
    }

    // LOCK: Prevent changing status if order is ALREADY Completed or Cancelled
    if (order.status === 'Completed' || order.status === 'Cancelled') {
      return res.status(400).json({
        message: `Order is already ${order.status} and cannot be modified.`,
      });
    }

    const previousStatus = order.status;
    order.status = status;

    // ONE-TIME CREDIT: Add to total walletBalance AND separate Cash vs Online/UPI buckets
    if (status === 'Completed' && previousStatus !== 'Completed') {
      const amountToCredit = Number(order.totalAmount) || 0;
      order.paymentStatus = 'Completed';
      vendor.walletBalance = (Number(vendor.walletBalance) || 0) + amountToCredit;

      if (String(order.paymentMethod).toLowerCase() === 'online') {
        vendor.onlineEarnings = (Number(vendor.onlineEarnings) || 0) + amountToCredit;
      } else {
        vendor.cashEarnings = (Number(vendor.cashEarnings) || 0) + amountToCredit;
      }

      await vendor.save();
    }

    const updatedOrder = await order.save();

    // Emit live socket event to Foodie User Room
    if (req.io) {
      req.io.to(order.user.toString()).emit('order_status_updated', updatedOrder);
    }

    res.json(updatedOrder);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};