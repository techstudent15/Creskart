// client/src/services/orderService.js

import axios from 'axios';

// Base URL for your backend API
// In a real application, this would be an environment variable (e.g., process.env.REACT_APP_API_URL)
const API_URL = 'http://localhost:5000/api/orders'; // Assuming your backend runs on port 5000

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
 * @typedef {Object} OrderItem
 * @property {string} productId - The ID of the product.
 * @property {number} quantity - The quantity of the product.
 * @property {number} price - The price of the product at the time of order.
 */

/**
 * @typedef {Object} ShippingAddress
 * @property {string} fullName
 * @property {string} addressLine1
 * @property {string} addressLine2
 * @property {string} city
 * @property {string} state
 * @property {string} postalCode
 * @property {string} phoneNumber
 */

/**
 * @typedef {Object} Order
 * @property {string} _id - Unique ID of the order.
 * @property {string} customerId - ID of the customer who placed the order.
 * @property {OrderItem[]} items - Array of products in the order.
 * @property {number} totalAmount - Total amount of the order.
 * @property {ShippingAddress} shippingAddress - The shipping address for the order.
 * @property {string} paymentStatus - Status of the payment (e.g., 'paid', 'pending', 'failed').
 * @property {string} deliveryStatus - Current delivery status ('processing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled').
 * @property {Date} orderDate - Timestamp of order creation.
 * // Add other fields like razorpayOrderId, razorpayPaymentId etc.
 */

/**
 * Service for handling order-related API calls.
 */
const orderService = {
  /**
   * Creates a new order.
   * This is typically called after successful payment gateway interaction.
   * @param {Object} orderData - The data for the new order.
   * @returns {Promise<Order>} The created order object.
   * @throws {Error} If the order creation fails.
   */
  createOrder: async (orderData) => {
    try {
      const response = await axios.post(`${API_URL}`, orderData, getAuthHeader());
      return response.data;
    } catch (error) {
      console.error('Create order API error:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Gets all orders for the authenticated customer.
   * @returns {Promise<Order[]>} An array of order objects.
   * @throws {Error} If fetching orders fails.
   */
  getOrdersForCustomer: async () => {
    try {
      const response = await axios.get(`${API_URL}/my-orders`, getAuthHeader());
      return response.data; // Assuming backend returns an array of orders
    } catch (error) {
      console.error('Get customer orders API error:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Gets orders that contain products from a specific seller.
   * This endpoint would typically be protected and require seller authentication.
   * @param {string} sellerId - The ID of the seller.
   * @returns {Promise<Order[]>} An array of order objects relevant to the seller.
   * @throws {Error} If fetching orders fails.
   */
  getOrdersForSeller: async (sellerId) => {
    try {
      // The backend should filter orders based on the sellerId from the authenticated user's token
      // or directly use the sellerId passed if it's an admin querying.
      // For a seller's view, the sellerId param might be redundant if backend uses token.
      const response = await axios.get(`${API_URL}/seller-orders/${sellerId}`, getAuthHeader());
      return response.data; // Assuming backend returns an array of orders
    } catch (error) {
      console.error('Get seller orders API error:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Gets a single order by its ID.
   * @param {string} orderId - The ID of the order.
   * @returns {Promise<Order>} The order object.
   * @throws {Error} If the order is not found or fetching fails.
   */
  getOrderById: async (orderId) => {
    try {
      const response = await axios.get(`${API_URL}/${orderId}`, getAuthHeader());
      return response.data;
    } catch (error) {
      console.error('Get order by ID API error:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Updates the delivery status of an order.
   * This would typically be called by a seller or an admin.
   * @param {string} orderId - The ID of the order to update.
   * @param {string} newStatus - The new delivery status (e.g., 'shipped', 'out_for_delivery', 'delivered').
   * @returns {Promise<Order>} The updated order object.
   * @throws {Error} If the update fails.
   */
  updateDeliveryStatus: async (orderId, newStatus) => {
    try {
      const response = await axios.patch(`${API_URL}/${orderId}/delivery-status`, { status: newStatus }, getAuthHeader());
      return response.data;
    } catch (error) {
      console.error('Update delivery status API error:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Sends an OTP for delivery confirmation.
   * @param {string} orderId - The ID of the order.
   * @returns {Promise<Object>} Success message.
   * @throws {Error} If sending OTP fails.
   */
  sendDeliveryOtp: async (orderId) => {
    try {
      const response = await axios.post(`${API_URL}/${orderId}/send-otp`, {}, getAuthHeader());
      return response.data;
    } catch (error) {
      console.error('Send delivery OTP API error:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Verifies the OTP for delivery confirmation.
   * @param {string} orderId - The ID of the order.
   * @param {string} otp - The OTP entered by the customer.
   * @returns {Promise<Object>} Success message.
   * @throws {Error} If OTP verification fails.
   */
  verifyDeliveryOtp: async (orderId, otp) => {
    try {
      const response = await axios.post(`${API_URL}/${orderId}/verify-otp`, { otp }, getAuthHeader());
      return response.data;
    } catch (error) {
      console.error('Verify delivery OTP API error:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Initiates payout for a delivered order.
   * This endpoint would be highly sensitive and require strong authentication/authorization.
   * @param {string} orderId - The ID of the order for which to initiate payout.
   * @returns {Promise<Object>} Payout confirmation.
   * @throws {Error} If payout initiation fails.
   */
  initiatePayout: async (orderId) => {
    try {
      const response = await axios.post(`${API_URL}/${orderId}/initiate-payout`, {}, getAuthHeader());
      return response.data;
    } catch (error) {
      console.error('Initiate payout API error:', error.response?.data || error.message);
      throw error;
    }
  },
};

export default orderService;
