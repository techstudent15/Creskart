// server/utils/otpGenerator.js

/**
 * Generates a random 6-digit One-Time Password (OTP).
 * @returns {string} A 6-digit OTP as a string.
 */
const generateOTP = () => {
  // Generate a random number between 100000 and 999999 (inclusive)
  const otp = Math.floor(100000 + Math.random() * 900000);
  return otp.toString(); // Convert to string
};

module.exports = { generateOTP };
