import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from './config/db.js';

import User from './models/User.js';
import Vendor from './models/Vendor.js';
import Order from './models/Order.js';
import Review from './models/Review.js';
import Category from './models/Category.js';

dotenv.config();

const clearAllData = async () => {
  try {
    await connectDB();

    console.log('🧹 Clearing all collections...');

    // Delete everything across all models
    await User.deleteMany({});
    await Vendor.deleteMany({});
    await Order.deleteMany({});
    await Review.deleteMany({});
    await Category.deleteMany({});

    console.log('✅ All data cleared successfully!');

    // Re-seed essential Super-Admin account so you can still log in as Admin
    await User.create({
      name: 'Super Admin',
      email: 'superadmin@laariwala.com',
      phone: '9999999999',
      password: 'SecretAdminPassword123',
      role: 'admin',
    });

    console.log('🔒 Super Admin re-created (superadmin@laariwala.com / SecretAdminPassword123)');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error clearing data:', error);
    process.exit(1);
  }
};

clearAllData();