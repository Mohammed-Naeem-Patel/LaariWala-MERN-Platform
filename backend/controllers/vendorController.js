import Vendor from '../models/Vendor.js';

// Helper to escape regex special characters
const escapeRegex = (text) => text.replace(/[-[\]{}()*+?.,\\^\$|#\s]/g, '\\$&');

export const getVendors = async (req, res) => {
  try {
    const { category, search } = req.query;
    let query = {};

    if (category && category !== 'All') {
      query.category = category;
    }

    if (search) {
      const cleanSearch = escapeRegex(search);
      query.$or = [
        { laariName: { $regex: cleanSearch,$options: 'i' } },
        { description: { $regex: cleanSearch,$options: 'i' } },
        { 'menu.name': { $regex: cleanSearch,$options: 'i' } },
      ];
    }

    const vendors = await Vendor.find(query).populate('user', 'name phone');
    res.json(vendors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getVendorById = async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.params.id).populate('user', 'name phone');
    if (!vendor) {
      return res.status(404).json({ message: 'Vendor not found' });
    }
    res.json(vendor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMyVendorProfile = async (req, res) => {
  try {
    let vendor = await Vendor.findOne({ user: req.user._id });
    if (!vendor) {
      vendor = await Vendor.create({
        user: req.user._id,
        laariName: `${req.user.name}'s Laari`,
        category: 'Pav Bhaji & Vadapav',
        description: 'Fresh and delicious street food.',
        address: 'Local Street Food Hub',
        location: { lat: 23.0225, lng: 72.5714 },
      });
    }
    res.json(vendor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateMyVendorProfile = async (req, res) => {
  try {
    const { laariName, category, description, address, timing, isOpen, image } = req.body;
    let vendor = await Vendor.findOne({ user: req.user._id });

    if (!vendor) {
      return res.status(404).json({ message: 'Vendor profile not found' });
    }

    vendor.laariName = laariName || vendor.laariName;
    vendor.category = category || vendor.category;
    vendor.description = description || vendor.description;
    vendor.address = address || vendor.address;
    vendor.timing = timing || vendor.timing;
    if (typeof isOpen === 'boolean') vendor.isOpen = isOpen;
    if (image) vendor.image = image;

    const updatedVendor = await vendor.save();

    // Broadcast live status update to all connected foodies (mobile & web)
    if (req.io) {
      req.io.emit('vendor_status_updated', {
        vendorId: updatedVendor._id.toString(),
        isOpen: updatedVendor.isOpen,
      });
    }

    res.json(updatedVendor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const addMenuItem = async (req, res) => {
  try {
    const { name, price, description, isVeg, image } = req.body;
    if (!name || price === undefined) {
      return res.status(400).json({ message: 'Please provide item name and price' });
    }

    const vendor = await Vendor.findOne({ user: req.user._id });
    if (!vendor) {
      return res.status(404).json({ message: 'Vendor profile not found. Please create profile first.' });
    }

    const newItem = {
      name,
      price: Number(price),
      description: description || '',
      isVeg: isVeg ?? true,
      image: image || 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=500',
    };

    vendor.menu.push(newItem);
    await vendor.save();

    // Real-time broadcast to foodies
    if (req.io) {
      req.io.emit('menu_updated', { vendorId: vendor._id, menu: vendor.menu });
    }

    res.status(201).json(vendor.menu);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const toggleMenuItem = async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ user: req.user._id });
    if (!vendor) return res.status(404).json({ message: 'Vendor profile not found' });

    const item = vendor.menu.id(req.params.itemId);
    if (!item) return res.status(404).json({ message: 'Menu item not found' });

    item.isAvailable = !item.isAvailable;
    await vendor.save();

    if (req.io) {
      req.io.emit('menu_updated', { vendorId: vendor._id, menu: vendor.menu });
    }

    res.json(vendor.menu);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteMenuItem = async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ user: req.user._id });
    if (!vendor) return res.status(404).json({ message: 'Vendor profile not found' });

    vendor.menu = vendor.menu.filter((item) => item._id.toString() !== req.params.itemId);
    await vendor.save();

    if (req.io) {
      req.io.emit('menu_updated', { vendorId: vendor._id, menu: vendor.menu });
    }

    res.json(vendor.menu);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateVendorLocation = async (req, res) => {
  try {
    const { lat, lng } = req.body;

    if (lat === undefined || lng === undefined) {
      return res.status(400).json({ message: 'Latitude and longitude are required' });
    }

    const vendor = await Vendor.findOne({ user: req.user._id });
    if (!vendor) {
      return res.status(404).json({ message: 'Vendor profile not found' });
    }

    vendor.location = { lat, lng };
    const updatedVendor = await vendor.save();

    if (req.io) {
      req.io.emit('vendor_location_updated', {
        vendorId: vendor._id,
        location: vendor.location,
      });
    }

    res.json(updatedVendor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};