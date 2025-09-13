// client/src/utils/validation.js

/**
 * This file contains reusable validation functions for common form fields.
 * These functions can be used with the `useForm` hook or independently
 * to validate user input.
 */

/**
 * Validates an email address.
 * @param {string} email - The email string to validate.
 * @returns {string | null} An error message if invalid, otherwise null.
 */
export const validateEmail = (email) => {
  if (!email) {
    return 'Email is required';
  }
  if (!/\S+@\S+\.\S+/.test(email)) {
    return 'Email address is invalid';
  }
  return null; // No error
};

/**
 * Validates a password.
 * @param {string} password - The password string to validate.
 * @param {number} minLength - The minimum required length for the password.
 * @returns {string | null} An error message if invalid, otherwise null.
 */
export const validatePassword = (password, minLength = 6) => {
  if (!password) {
    return 'Password is required';
  }
  if (password.length < minLength) {
    return `Password must be at least ${minLength} characters`;
  }
  return null; // No error
};

/**
 * Validates if two passwords match.
 * @param {string} password - The first password.
 * @param {string} confirmPassword - The second password (confirmation).
 * @returns {string | null} An error message if they don't match, otherwise null.
 */
export const validateConfirmPassword = (password, confirmPassword) => {
  if (!confirmPassword) {
    return 'Confirm Password is required';
  }
  if (confirmPassword !== password) {
    return 'Passwords do not match';
  }
  return null; // No error
};

/**
 * Validates if a string is not empty.
 * @param {string} value - The string value to validate.
 * @param {string} fieldName - The name of the field (for error message context).
 * @returns {string | null} An error message if empty, otherwise null.
 */
export const validateRequired = (value, fieldName) => {
  if (!value || value.trim() === '') {
    return `${fieldName} is required`;
  }
  return null; // No error
};

/**
 * Validates if a value is a positive number.
 * @param {any} value - The value to validate.
 * @param {string} fieldName - The name of the field (for error message context).
 * @returns {string | null} An error message if not a positive number, otherwise null.
 */
export const validatePositiveNumber = (value, fieldName) => {
  if (value === null || value === undefined || value === '') {
    return `${fieldName} is required`;
  }
  const num = Number(value);
  if (isNaN(num) || num <= 0) {
    return `${fieldName} must be a positive number`;
  }
  return null; // No error
};

/**
 * Validates a 6-digit postal code.
 * @param {string} postalCode - The postal code string to validate.
 * @returns {string | null} An error message if invalid, otherwise null.
 */
export const validatePostalCode = (postalCode) => {
  if (!postalCode) {
    return 'Postal Code is required';
  }
  if (!/^\d{6}$/.test(postalCode)) {
    return 'Invalid Postal Code (6 digits required)';
  }
  return null;
};

/**
 * Validates a 10-digit phone number.
 * @param {string} phoneNumber - The phone number string to validate.
 * @returns {string | null} An error message if invalid, otherwise null.
 */
export const validatePhoneNumber = (phoneNumber) => {
  if (!phoneNumber) {
    return 'Phone Number is required';
  }
  if (!/^\d{10}$/.test(phoneNumber)) {
    return 'Invalid Phone Number (10 digits required)';
  }
  return null;
};

/**
 * Validates an image URL.
 * @param {string} url - The URL string to validate.
 * @returns {string | null} An error message if invalid, otherwise null.
 */
export const validateImageUrl = (url) => {
  if (!url) {
    return 'Image URL is required';
  }
  // Basic regex for common image formats and http/https protocol
  if (!/^https?:\/\/.+\.(jpg|jpeg|png|gif|webp|svg)$/i.test(url)) {
    return 'Invalid image URL format (must be .jpg, .jpeg, .png, .gif, .webp, or .svg)';
  }
  return null;
};
