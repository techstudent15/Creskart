// server/middleware/agreementMiddleware.js

const SellerAgreement = require('../models/SellerAgreement'); // Assuming you have a SellerAgreement model
const User = require('../models/User'); // Assuming you have a User model (to verify user role)

/**
 * @desc Middleware to check if the authenticated user (seller) has agreed to terms.
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 * @access Private (Used on routes requiring seller agreement)
 */
exports.checkSellerAgreement = async (req, res, next) => {
  // This middleware assumes `req.user` is already populated by `authMiddleware`
  // and contains `id` and `role`.

  if (!req.user) {
    return res.status(401).json({ message: 'Not authenticated.' });
  }

  // Only apply this check to sellers
  if (req.user.role !== 'seller') {
    // If not a seller, they don't need to agree to seller terms.
    // Allow them to proceed or return an unauthorized message if the route is seller-specific.
    // For this middleware, we'll assume it's applied where only sellers are expected.
    return res.status(403).json({ message: 'Access denied. Only sellers can perform this action.' });
  }

  try {
    // Check if an agreement record exists for this seller
    const agreement = await SellerAgreement.findOne({ userId: req.user.id });

    if (!agreement || !agreement.agreed) { // Assuming 'agreed' field in SellerAgreement model
      return res.status(403).json({ message: 'Please agree to the seller terms and conditions first.' });
    }

    // If agreement exists and is marked as agreed, proceed
    next();
  } catch (error) {
    console.error('Error in agreement middleware:', error);
    res.status(500).json({ message: 'Server error during agreement check.' });
  }
};
