// server/middleware/roleMiddleware.js

/**
 * @desc Authorizes access based on user roles
 * @param {string[]} roles - An array of roles that are allowed to access the route.
 * @returns {Function} Express middleware function.
 */
const authorize = (roles = []) => {
  // roles param can be a single role string (e.g. 'admin')
  // or an array of roles (e.g. ['admin', 'seller'])
  if (typeof roles === 'string') {
    roles = [roles]; // Convert single role to array
  }

  return (req, res, next) => {
    // This middleware assumes `req.user` is already populated by `authMiddleware.protect`
    if (!req.user) {
      return res.status(401).json({ message: 'Not authenticated. Missing user information.' });
    }

    // Check if the user's role is included in the allowed roles array
    if (roles.length > 0 && !roles.includes(req.user.role)) {
      // User's role is not in the allowed roles
      return res.status(403).json({ message: 'Access denied. You do not have the required role.' });
    }

    next(); // User is authorized, proceed to the next middleware/route handler
  };
};

module.exports = { authorize };
