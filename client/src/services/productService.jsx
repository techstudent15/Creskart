// client/src/services/productService.js

import axios from 'axios';

// Base URL for your backend API
const API_URL = 'http://localhost:5000/api/products'; // Assuming your backend runs on port 5000

/**
 * Helper function to get the authorization header with the JWT token.
 * Optionally includes Content-Type header, but it's often better to let
 * Axios handle Content-Type for FormData automatically.
 * @param {boolean} [isFormData=false] - If true, omits Content-Type header to allow Axios to set it for FormData.
 * @returns {Object} An object containing the Authorization header and potentially Content-Type.
 * @throws {Error} If no token is found in localStorage.
 */
const getAuthHeader = (isFormData = false) => {
  const token = localStorage.getItem('token');
  if (!token) {
    throw new Error('No authentication token found. Please log in.');
  }

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  // For FormData, Axios automatically sets the correct 'Content-Type: multipart/form-data'
  // including the boundary, so we should NOT manually set it here.
  // If it's not FormData, we default to 'application/json'.
  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }

  return { headers };
};

/**
 * @typedef {Object} ProductData
 * @property {string} name - Name of the product.
 * @property {string} description - Description of the product.
 * @property {number} price - Price of the product.
 * @property {string} imageUrl - URL of the product image.
 * @property {string} category - Category of the product.
 * @property {string} [sellerId] - ID of the seller (auto-filled by backend from token).
 * @property {string} [status] - Product status ('pending', 'approved', 'rejected') (auto-filled by backend).
 */

/**
 * @typedef {Object} Product
 * @property {string} _id - Unique ID of the product.
 * @property {string} name - Name of the product.
 * @property {string} description - Description of the product.
 * @property {number} price - Price of the product.
 * @property {string} imageUrl - URL of the product image.
 * @property {string} category - Category of the product.
 * @property {string} sellerId - ID of the seller.
 * @property {string} status - Product status ('pending', 'approved', 'rejected').
 * @property {Date} createdAt - Timestamp of product creation.
 * @property {Date} updatedAt - Timestamp of last update.
 */

/**
 * Service for handling product-related API calls.
 */
const productService = {
  /**
   * Registers a new product.
   * This endpoint typically requires seller authentication.
   * @param {FormData} formData - The FormData object containing product data and the image file.
   * @returns {Promise<Product>} The created product object.
   * @throws {Error} If the product registration fails.
   */
  registerProduct: async (formData) => {
    try {
      // Pass true to getAuthHeader to indicate FormData, so Content-Type is not manually set
      const response = await axios.post(`${API_URL}`, formData, getAuthHeader(true));
      return response.data;
    } catch (error) {
      console.error('Register product API error:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Gets all approved products for general display (e.g., on ProductListingPage).
   * This endpoint might not require authentication or only require basic user authentication.
   * @returns {Promise<Product[]>} An array of approved product objects.
   * @throws {Error} If fetching products fails.
   */
  getAllProducts: async () => {
    try {
      // Assuming backend endpoint to get only approved products for public/customer view
      const response = await axios.get(`${API_URL}/approved`);
      return response.data;
    } catch (error) {
      console.error('Get all products API error:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Gets a single product by its ID.
   * @param {string} productId - The ID of the product.
   * @returns {Promise<Product>} The product object.
   * @throws {Error} If the product is not found or fetching fails.
   */
  getProductById: async (productId) => {
    try {
      const response = await axios.get(`${API_URL}/${productId}`);
      return response.data;
    } catch (error) {
      console.error('Get product by ID API error:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Gets all products associated with a specific seller.
   * This endpoint typically requires seller authentication.
   * @param {string} sellerId - The ID of the seller whose products to fetch.
   * @returns {Promise<Product[]>} An array of product objects for the given seller.
   * @throws {Error} If fetching seller products fails.
   */
  getProductsBySeller: async (sellerId) => {
    try {
      // The backend should verify that the authenticated user is indeed this seller or an admin.
      const response = await axios.get(`${API_URL}/seller/${sellerId}`, getAuthHeader());
      return response.data;
    } catch (error) {
      console.error('Get products by seller API error:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Gets all products for admin review (including pending, approved, rejected).
   * This endpoint typically requires admin authentication.
   * @returns {Promise<Product[]>} An array of all product objects.
   * @throws {Error} If fetching products for admin fails.
   */
  getAllProductsForAdmin: async () => {
    try {
      const response = await axios.get(`${API_URL}/admin/all`, getAuthHeader());
      return response.data;
    } catch (error) {
      console.error('Get all products for admin API error:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Updates the status of a product (e.g., 'approved', 'rejected').
   * This endpoint typically requires admin authentication.
   * @param {string} productId - The ID of the product to update.
   * @param {'approved' | 'rejected'} status - The new status for the product.
   * @returns {Promise<Product>} The updated product object.
   * @throws {Error} If the status update fails.
   */
  updateProductStatus: async (productId, status) => {
    try {
      const response = await axios.patch(`${API_URL}/${productId}/status`, { status }, getAuthHeader());
      return response.data;
    } catch (error) {
      console.error('Update product status API error:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Updates an existing product's details.
   * This endpoint typically requires seller authentication (for their own products) or admin authentication.
   * @param {string} productId - The ID of the product to update.
   * @param {FormData | Object} updatedData - The updated product data (can be FormData for image or plain object for text fields).
   * @returns {Promise<Product>} The updated product object.
   * @throws {Error} If the product update fails.
   */
  updateProduct: async (productId, updatedData) => {
    try {
      const isFormData = updatedData instanceof FormData;
      // Pass true to getAuthHeader if it's FormData, so Content-Type is not manually set
      const response = await axios.put(`${API_URL}/${productId}`, updatedData, getAuthHeader(isFormData));
      return response.data;
    } catch (error) {
      console.error('Update product API error:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Deletes a product.
   * This endpoint typically requires seller authentication (for their own products) or admin authentication.
   * @param {string} productId - The ID of the product to delete.
   * @returns {Promise<Object>} A success message or confirmation.
   * @throws {Error} If the product deletion fails.
   */
  deleteProduct: async (productId) => {
    try {
      const response = await axios.delete(`${API_URL}/${productId}`, getAuthHeader());
      return response.data;
    } catch (error) {
      console.error('Delete product API error:', error.response?.data || error.message);
      throw error;
    }
  },
};

export default productService;
