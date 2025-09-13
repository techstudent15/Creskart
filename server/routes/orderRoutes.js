// server/routes/orderRoutes.js

const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController'); // Import order controller
const { protect } = require('../middleware/authMiddleware'); // For authentication
const { authorize } = require('../middleware/roleMiddleware'); // For role-based authorization

/**
 * @desc Order Routes
 * These routes handle order creation, fetching, and status updates.
 */

// Create a new order (typically called by payment verification)
// POST /api/orders
// This route is usually called internally after successful payment, not directly by frontend.
// It still needs protection to ensure only authenticated users can place orders.
router.post('/', protect, orderController.createOrder);

// Get all orders for the authenticated customer
// GET /api/orders/my-orders
router.get('/my-orders', protect, authorize(['customer']), orderController.getOrdersForCustomer);

// Get orders relevant to a specific seller (orders containing their products)
// GET /api/orders/seller-orders/:sellerId
router.get('/seller-orders/:sellerId', protect, authorize(['seller', 'admin']), orderController.getOrdersForSeller);

// Get a single order by ID
// GET /api/orders/:id
router.get('/:id', protect, orderController.getOrderById); // Accessible by customer, seller (of product in order), or admin

// Update the delivery status of an order
// PATCH /api/orders/:id/delivery-status
router.patch('/:id/delivery-status', protect, authorize(['seller', 'admin']), orderController.updateDeliveryStatus);

// Send OTP for delivery confirmation
// POST /api/orders/:id/send-otp
router.post('/:id/send-otp', protect, authorize(['seller', 'admin']), orderController.sendDeliveryOtp); // Route for sending OTP

// Verify OTP for delivery confirmation
// POST /api/orders/:id/verify-otp
router.post('/:id/verify-otp', protect, authorize(['customer']), orderController.verifyDeliveryOtp); // Route for customer to verify OTP

// Initiate payout for a delivered order
// POST /api/orders/:id/initiate-payout
router.post('/:id/initiate-payout', protect, authorize(['admin']), orderController.initiatePayout); // Admin-only for now

module.exports = router;
