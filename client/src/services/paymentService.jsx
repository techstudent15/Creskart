// client/src/services/paymentService.js

import axios from 'axios';

// Base URL for your backend API
// In a real application, this would be an environment variable (e.g., process.env.REACT_APP_API_URL)
const API_URL = 'http://localhost:5000/api/payments'; // Assuming your backend runs on port 5000

/**
 * Helper function to get the authorization header with the JWT token.
 * @returns {Object} An object containing the Authorization header.
 * @throws {Error} If no token is found in localStorage.
 */
const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  if (!token) {
    // In a real app, you might redirect to login or handle this more gracefully.
    throw new Error('No authentication token found. Please log in.');
  }
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

/**
 * @typedef {Object} RazorpayOrderCreationData
 * @property {Array<Object>} items - Array of cart items (productId, quantity, price).
 * @property {number} totalAmount - Total amount of the order.
 * @property {Object} shippingAddress - Shipping address details.
 */

/**
 * @typedef {Object} RazorpayOrderResponse
 * @property {string} id - Razorpay Order ID.
 * @property {number} amount - Amount in smallest currency unit (e.g., paise for INR).
 * @property {string} currency - Currency code (e.g., 'INR').
 * // Add other Razorpay order properties as needed
 */

/**
 * @typedef {Object} PaymentVerificationData
 * @property {string} razorpay_order_id - The Razorpay order ID.
 * @property {string} razorpay_payment_id - The Razorpay payment ID.
 * @property {string} razorpay_signature - The Razorpay signature.
 * @property {string} orderId - Your backend's internal order ID.
 */

/**
 * @typedef {Object} PaymentVerificationResponse
 * @property {boolean} success - True if payment was verified successfully.
 * @property {string} message - A message describing the verification result.
 * @property {string} [orderId] - Your backend's internal order ID if successful.
 */

/**
 * Service for handling payment-related API calls, specifically for Razorpay.
 */
const paymentService = {
  /**
   * Creates a Razorpay order on the backend.
   * This is the first step before opening the Razorpay checkout popup.
   * @param {RazorpayOrderCreationData} orderData - Data required to create the order (items, total, shipping).
   * @returns {Promise<RazorpayOrderResponse>} The Razorpay order details.
   * @throws {Error} If the order creation fails on the backend.
   */
  createRazorpayOrder: async (orderData) => {
    try {
      // The backend will interact with Razorpay API using your keys
      const response = await axios.post(`${API_URL}/create-order`, orderData, getAuthHeader());
      return response.data; // Should contain Razorpay order_id, amount, currency etc.
    } catch (error) {
      console.error('Create Razorpay order API error:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Verifies the payment after successful interaction with Razorpay's checkout.
   * This is crucial for security to ensure the payment was legitimate.
   * @param {PaymentVerificationData} verificationData - Data from Razorpay's handler and your internal order ID.
   * @returns {Promise<PaymentVerificationResponse>} Verification result.
   * @throws {Error} If the verification fails on the backend.
   */
  verifyPayment: async (verificationData) => {
    try {
      const response = await axios.post(`${API_URL}/verify-payment`, verificationData, getAuthHeader());
      return response.data; // Should indicate success/failure and potentially your order ID
    } catch (error) {
      console.error('Payment verification API error:', error.response?.data || error.message);
      throw error;
    }
  },

  // You might add more payment-related functions here, e.g., for refunds, etc.
};

export default paymentService;
