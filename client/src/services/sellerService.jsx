// client/src/services/sellerService.js

import axios from 'axios';

// Base URL for your backend API
const API_URL = 'http://localhost:5000/api/sellers'; // Assuming your backend has a /api/sellers endpoint

/**
 * Helper function to get the authorization header with the JWT token.
 * @returns {Object} An object containing the Authorization header.
 * @throws {Error} If no token is found in localStorage.
 */
const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  if (!token) {
    throw new Error('No authentication token found. Please log in.');
  }
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

/**
 * Service for handling seller-specific API calls, particularly for agreements.
 */
const sellerService = {
  /**
   * Checks if a seller has already agreed to the terms and conditions.
   * This endpoint typically requires seller authentication.
   * @param {string} sellerId - The ID of the seller to check.
   * @returns {Promise<boolean>} True if the seller has agreed, false otherwise.
   * @throws {Error} If the API call fails.
   */
  checkSellerAgreement: async (sellerId) => {
    try {
      const response = await axios.get(`${API_URL}/${sellerId}/agreement-status`, getAuthHeader());
      // Assuming backend returns { hasAgreed: true/false }
      return response.data.hasAgreed;
    } catch (error) {
      console.error('Check seller agreement API error:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Records that a seller has agreed to the terms and conditions.
   * This endpoint typically requires seller authentication.
   * @param {string} sellerId - The ID of the seller agreeing to terms.
   * @returns {Promise<Object>} Confirmation of agreement.
   * @throws {Error} If recording the agreement fails.
   */
  agreeToTerms: async (sellerId) => {
    try {
      const response = await axios.post(`${API_URL}/${sellerId}/agree-to-terms`, {}, getAuthHeader());
      return response.data; // Assuming backend returns a success message or object
    } catch (error) {
      console.error('Agree to terms API error:', error.response?.data || error.message);
      throw error;
    }
  },

  // You might add other seller-specific services here, e.g.,
  // - getSellerProfile: (sellerId) => axios.get(`${API_URL}/${sellerId}/profile`, getAuthHeader())
  // - updateSellerProfile: (sellerId, data) => axios.put(`${API_URL}/${sellerId}/profile`, data, getAuthHeader())
};

export default sellerService;
