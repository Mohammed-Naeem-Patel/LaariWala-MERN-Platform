import User from '../models/User.js';
import Vendor from '../models/Vendor.js';
import Order from '../models/Order.js';
import Category from '../models/Category.js';

// 1. Dashboard Statistics & Analytics Report
export const getAdminStats = async (req, res) => {
  try {
    const totalFoodies = await User.countDocuments({ role: 'foodie' });
    const totalVendors = await Vendor.countDocuments();
    const totalOrders = await Order.countDocuments();
    const totalCategories = await Category.countDocuments();

    const completedOrders = await Order.find({ status: 'Completed' });
    const totalRevenue = completedOrders.reduce((sum, order) => sum + order.totalAmount, 0);
    const activeStalls = await Vendor.countDocuments({ isOpen: true });

    res.json({ totalFoodies, totalVendors, totalOrders, totalCategories, totalRevenue, activeStalls });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 2. Manage Foodies / Users
export const getAllFoodies = async (req, res) => {
  try {
    const foodies = await User.find({ role: 'foodie' }).select('-password').sort({ createdAt: -1 });
    res.json(foodies);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const deleteUserAdmin = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    
    let deletedVendorId = null;
    if (user && user.role === 'vendor') {
      const vendor = await Vendor.findOneAndDelete({ user: user._id });
      if (vendor) deletedVendorId = vendor._id;
    } else {
      // Check if there's an orphaned vendor profile tied to this ID
      const orphanedVendor = await Vendor.findOneAndDelete({ user: req.params.id });
      if (orphanedVendor) deletedVendorId = orphanedVendor._id;
    }

    if (user) {
      await User.findByIdAndDelete(req.params.id);
    }

    // Broadcast live deletion/removal event
    if (req.io) {
      req.io.emit('admin_user_deleted', { userId: req.params.id, vendorId: deletedVendorId });
    }

    res.json({ message: 'User/Foodie deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 3. Manage Vendors
export const getAllVendorsAdmin = async (req, res) => {
  try {
    const vendors = await Vendor.find().populate('user', 'name email phone').sort({ createdAt: -1 });
    res.json(vendors);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Added robust vendor deletion handler for Admin Panel
export const deleteVendorAdmin = async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) return res.status(404).json({ message: 'Vendor stall not found' });

    // If a linked user account exists, delete it too
    if (vendor.user) {
      await User.findByIdAndDelete(vendor.user);
    }

    // Delete the vendor profile
    await Vendor.findByIdAndDelete(req.params.id);

    // Broadcast live deletion event
    if (req.io) {
      req.io.emit('admin_vendor_deleted', { vendorId: req.params.id });
    }

    res.json({ message: 'Vendor stall deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const toggleVendorAdminStatus = async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) return res.status(404).json({ message: 'Vendor stall not found' });

    vendor.isOpen = !vendor.isOpen;
    await vendor.save();

    // Broadcast status change so Admin and Foodies update instantly
    if (req.io) {
      req.io.emit('vendor_status_updated', {
        vendorId: vendor._id.toString(),
        isOpen: vendor.isOpen,
      });
    }

    res.json({ message: `Stall status updated to ${vendor.isOpen ? 'LIVE' : 'CLOSED'}`, vendor });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 4. Manage Categories
export const getCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json(categories);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const createCategory = async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ message: 'Category name is required' });

    const exists = await Category.findOne({ name });
    if (exists) return res.status(400).json({ message: 'Category already exists' });

    const category = await Category.create({ name, description });
    if (req.io) req.io.emit('category_updated');

    res.status(201).json(category);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const deleteCategory = async (req, res) => {
  try {
    await Category.findByIdAndDelete(req.params.id);
    if (req.io) req.io.emit('category_updated');
    res.json({ message: 'Category removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 5. Manage All Platform Orders
export const getAllOrdersAdmin = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name phone')
      .populate('vendor', 'laariName')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};