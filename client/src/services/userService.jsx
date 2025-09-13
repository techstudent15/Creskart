// client/src/services/userService.js

import axios from 'axios';

// Base URL for your backend API
const API_URL = 'http://localhost:5000/api/users'; // Assuming your backend runs on port 5000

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
 * Service for handling user-related API calls.
 */
const userService = {
  /**
   * Fetches the authenticated user's profile.
   * @returns {Promise<Object>} The user profile object.
   * @throws {Error} If fetching the profile fails.
   */
  getUserProfile: async () => {
    try {
      const response = await axios.get(`${API_URL}/profile`, getAuthHeader());
      return response.data;
    } catch (error) {
      console.error('Get user profile API error:', error.response?.data || error.message);
      throw error;
    }
  },

  // You can add more user-related functions here, e.g.,
  // updateUserProfile: async (userData) => { ... }
  // changePassword: async (passwordData) => { ... }
};

export default userService;
