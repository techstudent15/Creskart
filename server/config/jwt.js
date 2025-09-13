// server/config/jwt.js

const dotenv = require('dotenv');

// Load environment variables from .env file
dotenv.config();

/**
 * JWT configuration object.
 * It defines the secret key and expiration time for tokens.
 * The secret key should be a strong, random string stored securely in environment variables.
 */
const jwtConfig = {
  secret: process.env.JWT_SECRET || 'supersecretjwtkey', // Fallback for development, use a strong secret in production
  expiresIn: '1h', // Token expiration time (e.g., '1h', '7d', '30m')
};

module.exports = jwtConfig;
