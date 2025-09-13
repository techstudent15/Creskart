// server/routes/otpRoutes.js

const express = require('express');
const router = express.Router();
const otpController = require('../controllers/otpController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// ✅ Route file load log
console.log("✅ otpRoutes.js is loaded");

/**
 * @desc OTP Routes
 * These routes handle the generation, sending, and verification of OTPs for both delivery and registration.
 */

// 👉 Registration OTP routes

// Generate and send OTP for user registration
// POST /api/otp/send-registration-otp
router.post('/send-registration-otp', (req, res, next) => {
  console.log("📩 Route HIT: /send-registration-otp");
  next();
}, otpController.sendRegistrationOtp);

// Verify OTP for user registration
// POST /api/otp/verify-registration-otp
router.post('/verify-registration-otp', (req, res, next) => {
  console.log("🔐 Route HIT: /verify-registration-otp");
  next();
}, otpController.verifyRegistrationOtp);

// 👉 Delivery OTP routes

// Generate and send OTP for delivery confirmation
// POST /api/otp/send-delivery-otp
router.post('/send-delivery-otp', protect, authorize(['seller', 'admin']), (req, res, next) => {
  console.log("🚚 Route HIT: /send-delivery-otp");
  next();
}, otpController.sendDeliveryOtp);

// Verify OTP for delivery confirmation
// POST /api/otp/verify-delivery-otp
router.post('/verify-delivery-otp', protect, authorize(['customer']), (req, res, next) => {
  console.log("✅ Route HIT: /verify-delivery-otp");
  next();
}, otpController.verifyDeliveryOtp);

module.exports = router;
