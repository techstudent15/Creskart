// server/middleware/authMiddleware.js

const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/jwt'); // Import JWT configuration
const User = require('../models/User'); // Assuming you have a User model

/**
 * @desc Protects routes by verifying JWT token
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 * @access Private (Used on routes requiring authentication)
 */
exports.protect = async (req, res, next) => {
  let token;

  // Check for token in 'Authorization' header (Bearer token)
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, jwtConfig.secret);

      // Attach user from token payload to the request object
      // We select '-password' to exclude the password field from the user object
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        return res.status(401).json({ message: 'Not authorized, user not found' });
      }

      next(); // Proceed to the next middleware/route handler
    } catch (error) {
      console.error('Token verification error:', error);
      if (error.name === 'TokenExpiredError') {
        return res.status(401).json({ message: 'Not authorized, token expired' });
      }
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    res.status(401).json({ message: 'Not authorized, no token' });
  }
};

/**
 * @desc Authorizes access based on user roles
 * @param {string[]} roles - An array of roles that are allowed to access the route.
 * @returns {Function} Express middleware function.
 */
exports.authorize = (roles = []) => {
  // roles param can be a single role string (e.g. 'admin')
  // or an array of roles (e.g. ['admin', 'seller'])
  if (typeof roles === 'string') {
    roles = [roles]; // Convert single role to array
  }

  return (req, res, next) => {
    // This middleware assumes `req.user` is already populated by `protect` middleware
    if (!req.user) {
      return res.status(401).json({ message: 'Not authenticated. Missing user information.' });
    }

    if (roles.length > 0 && !roles.includes(req.user.role)) {
      // User's role is not in the allowed roles
      return res.status(403).json({ message: 'Access denied. You do not have the required role.' });
    }

    next(); // User is authorized, proceed
  };
};
