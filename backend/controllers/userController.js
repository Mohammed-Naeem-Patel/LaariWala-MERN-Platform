import User from '../models/User.js';
import Vendor from '../models/Vendor.js';

// Get current user profile
export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    let vendorData = null;
    if (user.role === 'vendor') {
      vendorData = await Vendor.findOne({ user: user._id });
    }

    res.json({
      ...user.toObject(),
      vendorProfile: vendorData
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update user profile (Name, Email, Phone, Password, & Vendor details if applicable)
export const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.name = req.body.name || user.name;
    user.email = req.body.email || user.email;
    user.phone = req.body.phone || user.phone;

    // If password update is requested
    if (req.body.password && req.body.password.trim() !== '') {
      if (req.body.password.length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters long' });
      }
      // 🔑 FIX: Assign plain text password directly! 
      // Mongoose schema pre('save') hook will hash it securely once automatically.
      user.password = req.body.password; 
    }

    const updatedUser = await user.save();

    // If user is a vendor and sent vendor stall updates
    let updatedVendor = null;
    if (user.role === 'vendor' && req.body.laariName) {
      updatedVendor = await Vendor.findOne({ user: user._id });
      if (updatedVendor) {
        updatedVendor.laariName = req.body.laariName || updatedVendor.laariName;
        updatedVendor.description = req.body.description || updatedVendor.description;
        updatedVendor.address = req.body.address || updatedVendor.address;
        await updatedVendor.save();
      }
    }

    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      phone: updatedUser.phone,
      role: updatedUser.role,
      vendorProfile: updatedVendor,
      token: req.headers.authorization?.split(' ')[1]
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};