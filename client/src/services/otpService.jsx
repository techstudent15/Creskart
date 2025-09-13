// client/src/services/otpService.js

import axios from 'axios';
import { API_BASE_URL } from '../utils/constants';

const OTP_API_URL = `${API_BASE_URL}/otp`;

const otpService = {
  /**
   * Sends an OTP to the provided email for registration verification.
   * @param {string} email - The email to send OTP to.
   * @returns {Promise<Object>} Success message from the backend.
   * @throws {Error} If the API call fails.
   */
  sendRegistrationOtp: async (email) => {
    try {
      const response = await axios.post(`${OTP_API_URL}/send-registration-otp`, { email });
      return response.data;
    } catch (error) {
      console.error('sendRegistrationOtp API error:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Verifies the OTP for registration.
   * @param {string} email - The email associated with the OTP.
   * @param {string} otp - The OTP entered by the user.
   * @returns {Promise<Object>} Success status and message.
   * @throws {Error} If the API call fails.
   */
  verifyRegistrationOtp: async (email, otp) => {
    try {
      const response = await axios.post(`${OTP_API_URL}/verify-registration-otp`, { email, otp });
      return response.data;
    } catch (error) {
      console.error('verifyRegistrationOtp API error:', error.response?.data || error.message);
      throw error;
    }
  },

  // You can add other OTP-related functions here if needed,
  // such as for delivery verification.
};

export default otpService;
