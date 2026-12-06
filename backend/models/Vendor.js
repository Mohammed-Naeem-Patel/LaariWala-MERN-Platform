import mongoose from 'mongoose';

const menuItemSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  price: { type: Number, required: true },
  description: { type: String, default: '' },
  isVeg: { type: Boolean, default: true },
  isAvailable: { type: Boolean, default: true },
  image: { type: String, default: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=500' },
});

const vendorSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    laariName: {
      type: String,
      required: [true, 'Please provide laari/stall name'],
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    categories: {
      type: [String],
      default: [],
    },
    description: {
      type: String,
      default: 'Fresh and delicious street food.',
    },
    address: {
      type: String,
      default: 'Main Street',
    },
    location: {
      lat: { type: Number, required: true, default: 23.0225 },
      lng: { type: Number, required: true, default: 72.5714 },
    },
    timing: {
      type: String,
      default: '4:00 PM - 10:30 PM',
    },
    rating: {
      type: Number,
      default: 4.5,
    },
    isOpen: {
      type: Boolean,
      default: true,
    },
    walletBalance: {
      type: Number,
      default: 0,
    },
    cashEarnings: {
      type: Number,
      default: 0,
    },
    onlineEarnings: {
      type: Number,
      default: 0,
    },
    image: {
      type: String,
      default: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=500',
    },
    menu: [menuItemSchema],
  },
  { timestamps: true }
);

const Vendor = mongoose.model('Vendor', vendorSchema);
export default Vendor;