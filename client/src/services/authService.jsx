// client/src/services/authService.js

import axios from 'axios';

// Base URL for your backend API
// In a real application, this would be an environment variable (e.g., process.env.REACT_APP_API_URL)
const API_URL = 'http://localhost:5000/api/auth'; // Assuming your backend runs on port 5000

/**
 * @typedef {Object} UserData
 * @property {string} _id - User ID.
 * @property {string} email - User email.
 * @property {string} role - User role ('customer', 'seller', 'admin').
 * @property {string} name - User's name.
 */

/**
 * @typedef {Object} AuthResponse
 * @property {string} token - JWT token.
 * @property {UserData} user - User data.
 */

/**
 * Service for handling authentication-related API calls.
 */
const authService = {
  /**
   * Logs in a user.
   * @param {string} email - User's email.
   * @param {string} password - User's password.
   * @returns {Promise<AuthResponse>} Data containing JWT token and user info.
   * @throws {Error} If the login fails.
   */
  login: async (email, password) => {
    try {
      const response = await axios.post(`${API_URL}/login`, { email, password });
      // Assuming the backend returns { token: '...', user: { ... } }
      return response.data;
    } catch (error) {
      console.error('Login API error:', error.response?.data || error.message);
      throw error; // Re-throw to be caught by AuthContext
    }
  },

  /**
   * Registers a new user.
   * @param {Object} userData - User registration data (name, email, password, role).
   * @returns {Promise<AuthResponse>} Data containing JWT token and user info.
   * @throws {Error} If the registration fails.
   */
  register: async (userData) => {
    try {
      const response = await axios.post(`${API_URL}/register`, userData);
      // Assuming the backend returns { token: '...', user: { ... } }
      return response.data;
    } catch (error) {
      console.error('Register API error:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Fetches the profile of the authenticated user.
   * This is typically used to re-authenticate a user based on a stored token.
   * @param {string} token - The JWT token.
   * @returns {Promise<UserData | null>} User data if token is valid, otherwise null.
   * @throws {Error} If the API call fails for other reasons.
   */
  getProfile: async (token) => {
    try {
      const response = await axios.get(`${API_URL}/profile`, {
        headers: {
          Authorization: `Bearer ${token}`, // Send token in Authorization header
        },
      });
      return response.data; // Assuming backend returns user object directly
    } catch (error) {
      console.error('Get profile API error:', error.response?.data || error.message);
      // If token is invalid/expired, backend should return 401, which will be caught here.
      // We return null to indicate invalid token, allowing AuthContext to clear it.
      if (error.response && error.response.status === 401) {
        return null;
      }
      throw error; // Re-throw other errors
    }
  },

  /**
   * Requests a password reset link/OTP for a given email.
   * @param {string} email - The email address for password reset.
   * @returns {Promise<Object>} Success message.
   * @throws {Error} If the request fails.
   */
  requestPasswordReset: async (email) => {
    try {
      const response = await axios.post(`${API_URL}/forgot-password`, { email });
      return response.data;
    } catch (error) {
      console.error('Forgot password API error:', error.response?.data || error.message);
      throw error;
    }
  },

  // You might add more functions here for:
  // - resetPassword: (token, newPassword) => axios.post(`${API_URL}/reset-password`, { token, newPassword })
  // - changePassword: (oldPassword, newPassword) => axios.post(`${API_URL}/change-password`, { oldPassword, newPassword }, { headers: { Authorization: `Bearer ${token}` } })
};

export default authService;
