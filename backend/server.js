import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './config/db.js';

import authRoutes from './routes/authRoutes.js';
import vendorRoutes from './routes/vendorRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import userRoutes from './routes/userRoutes.js';
import Vendor from './models/Vendor.js';

dotenv.config();
connectDB();

const app = express();
const httpServer = createServer(app);

// Configure Socket.IO with CORS for LAN / mobile access
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  },
});

app.use(cors());
app.use(express.json());

// Attach io instance to req so controllers can emit real-time events
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/vendors', vendorRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/users', userRoutes);

// Socket.IO Room Listeners & Real-Time Connection Handling
io.on('connection', (socket) => {
  console.log('⚡ Client connected to Socket.IO:', socket.id);

  // Foodie joins room using their User ID
  socket.on('join_user_room', (userId) => {
    if (userId) {
      socket.join(userId);
      console.log(`👤 User ${userId} joined their notification room`);
    }
  });

  // Vendor joins room using their Vendor ID
  socket.on('join_vendor_room', (vendorId) => {
    if (vendorId) {
      socket.join(vendorId);
      socket.vendorId = vendorId; // Associate vendorId with socket for disconnect handling
      console.log(`🏪 Vendor ${vendorId} joined their order room`);
    }
  });

  // Handle sudden tab close / network drop for Vendors
  socket.on('disconnect', async () => {
    console.log('🔥 Client disconnected:', socket.id);

    if (socket.vendorId) {
      try {
        const updatedVendor = await Vendor.findByIdAndUpdate(
          socket.vendorId,
          { isOpen: false },
          { new: true }
        );
        if (updatedVendor) {
          // Broadcast offline status live to all foodies exploring or viewing vendor details
          io.emit('vendor_status_updated', { vendorId: socket.vendorId, isOpen: false });
          console.log(`🏪 Vendor ${socket.vendorId} automatically set to CLOSED on disconnect.`);
        }
      } catch (err) {
        console.error('Error auto-closing vendor on disconnect:', err.message);
      }
    }
  });
});

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});