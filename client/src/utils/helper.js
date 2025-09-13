// client/src/utils/helpers.js

/**
 * This file contains various helper functions used throughout the CRESKART frontend application.
 * These functions provide reusable logic for common tasks.
 */

/**
 * Formats a given date string or Date object into a readable date string.
 * @param {string | Date} dateInput - The date string or Date object to format.
 * @returns {string} The formatted date string (e.g., "MM/DD/YYYY").
 */
export const formatDate = (dateInput) => {
  if (!dateInput) return '';
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) {
    return 'Invalid Date';
  }
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
};

/**
 * Formats a numeric price value into a currency string.
 * @param {number} price - The price value.
 * @param {string} currencySymbol - The currency symbol (e.g., '$', '₹').
 * @returns {string} The formatted price string (e.g., "₹123.45").
 */
export const formatPrice = (price, currencySymbol = '₹') => { // Changed default to Rupee symbol
  if (typeof price !== 'number' || isNaN(price)) {
    return `${currencySymbol}0.00`;
  }
  return `${currencySymbol}${price.toFixed(2)}`;
};

/**
 * Truncates a string to a specified length and appends an ellipsis if it exceeds the length.
 * @param {string} text - The input string.
 * @param {number} maxLength - The maximum desired length of the string.
 * @returns {string} The truncated string.
 */
export const truncateText = (text, maxLength) => {
  if (!text || text.length <= maxLength) {
    return text;
  }
  return `${text.substring(0, maxLength)}...`;
};

// You can add more helper functions as needed:
// - validateEmail: (email) => boolean
// - validatePassword: (password) => boolean
// - generateRandomString: (length) => string
// - debounce: (func, delay) => Function
