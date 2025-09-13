// client/src/utils/constants.js

/**
 * This file contains various constant values used throughout the CRESKART frontend application.
 * Centralizing these values makes them easier to manage and update.
 */

// API Base URL
// It's highly recommended to use environment variables for this in a production setup.
// Example: process.env.REACT_APP_API_BASE_URL
export const API_BASE_URL = 'http://localhost:5000/api';

// User Roles
export const USER_ROLES = {
  CUSTOMER: 'customer',
  SELLER: 'seller',
  ADMIN: 'admin',
};

// Product Statuses
export const PRODUCT_STATUSES = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
};

// Order Delivery Statuses
export const DELIVERY_STATUSES = {
  PROCESSING: 'processing',
  SHIPPED: 'shipped',
  OUT_FOR_DELIVERY: 'out_for_delivery',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
};

// Local Storage Keys
export const LOCAL_STORAGE_KEYS = {
  AUTH_TOKEN: 'token',
  CART_ITEMS: 'creskart_cart',
};

// Razorpay Configuration (Sensitive - ideally fetched from backend or env)
// For demonstration, a placeholder is used. In production, the key should be
// loaded securely, potentially from a backend endpoint.
export const RAZORPAY_KEY_ID = 'rzp_test_YOUR_KEY_ID'; // REPLACE WITH YOUR ACTUAL RAZORPAY KEY ID

// Default Product Image Placeholder
export const DEFAULT_PRODUCT_IMAGE_URL = 'https://placehold.co/600x400/cccccc/333333?text=No+Image+Available';

// Other potential constants:
// - Pagination limits
// - Currency symbols
// - Default values for filters
// - Timeout durations
