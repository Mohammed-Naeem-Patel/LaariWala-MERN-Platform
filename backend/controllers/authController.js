import User from '../models/User.js';
import Vendor from '../models/Vendor.js';
import jwt from 'jsonwebtoken';

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// @route   POST /api/auth/register
export const registerUser = async (req, res) => {
  try {
    const { name, email, phone, password, role, category, categories, image } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({ 
        message: 'Please provide all required fields: name, email, phone, and password' 
      });
    }

    const userRole = role === 'vendor' ? 'vendor' : 'foodie';

    // Normalize selected categories for vendors (supports array or single string)
    let normalizedCategories = [];
    if (Array.isArray(categories) && categories.length > 0) {
      normalizedCategories = categories.map((c) => String(c).trim()).filter(Boolean);
    } else if (typeof category === 'string' && category.trim() !== '') {
      normalizedCategories = category
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean);
    }

    if (userRole === 'vendor' && normalizedCategories.length === 0) {
      return res.status(400).json({
        message: 'Please select at least one food category for your Laari.',
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    const user = await User.create({
      name,
      email: normalizedEmail,
      phone,
      password,
      role: userRole,
    });

    // Auto-create initial vendor document if registering as a vendor
    if (userRole === 'vendor') {
      try {
        await Vendor.create({
          user: user._id,
          laariName: `${name}'s Laari`,
          category: normalizedCategories.join(', '),
          categories: normalizedCategories,
          image: image || 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=500',
          address: 'Main Street',
          isOpen: true,
          menu: [],
        });
      } catch (vendorError) {
        console.error('Error auto-creating vendor profile:', vendorError.message);
      }
    }

    const token = generateToken(user._id);

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      token,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route   POST /api/auth/login
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const user = await User.findOne({ email: normalizedEmail }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = generateToken(user._id);

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      token,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route   GET /api/auth/me
export const getMe = async (req, res) => {
  res.json(req.user);
};