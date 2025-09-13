// server/app.js

const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors'); // Import cors middleware
const connectDB = require('./config/db'); // Import database connection
const { notFound, errorHandler } = require('./middleware/errorMiddleware'); // Import error handling middleware
const path = require('path'); // Import path module

// Import routes
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const userRoutes = require('./routes/userRoutes');
const adminRoutes = require('./routes/adminRoutes');
const otpRoutes = require('./routes/otpRoutes');
const sellerRoutes = require('./routes/sellerRoutes'); // Import seller routes

// Load environment variables
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Middleware
app.use(express.json()); // Body parser for JSON data
app.use(express.urlencoded({ extended: false })); // Body parser for URL-encoded data

// Enable CORS
// In a production environment, you should restrict this to your frontend's domain.
app.use(cors());

// Serve static files from the 'uploads' directory
// This makes files in server/uploads accessible via /uploads URL path
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/otp', otpRoutes);
app.use('/api/sellers', sellerRoutes); // Use seller routes

// Basic route for testing
app.get('/', (req, res) => {
  res.send('CRESKART API is running...');
});

// Error handling middleware (must be after all routes)
app.use(notFound); // 404 Not Found handler
app.use(errorHandler); // General error handler

module.exports = app;
