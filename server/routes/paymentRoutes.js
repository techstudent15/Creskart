// server/routes/paymentRoutes.js

const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController'); // Import payment controller
const { protect } = require('../middleware/authMiddleware'); // For authentication

/**
 * @desc Payment Routes
 * These routes handle the creation and verification of payments, specifically for Razorpay.
 */

// Create a Razorpay order
// POST /api/payments/create-order
router.post('/create-order', protect, paymentController.createRazorpayOrder);

// Verify Razorpay payment signature
// POST /api/payments/verify-payment
router.post('/verify-payment', protect, paymentController.verifyPayment);

module.exports = router;
