// server/config/razorpay.js

const dotenv = require('dotenv');

// Load environment variables from .env file
dotenv.config();

/**
 * Razorpay configuration object.
 * It defines the Key ID and Key Secret required to authenticate with the Razorpay API.
 * These keys should be stored securely in environment variables and never hardcoded.
 */
const razorpayConfig = {
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_YOUR_KEY_ID', // Replace with your actual Test Key ID
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'YOUR_RAZORPAY_SECRET', // Replace with your actual Test Key Secret
};

module.exports = razorpayConfig;
