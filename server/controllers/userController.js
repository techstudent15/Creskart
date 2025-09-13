// server/controllers/userController.js

const User = require('../models/User'); // Assuming you have a User model
// const bcrypt = require('bcryptjs'); // REMOVE THIS IMPORT

/**
 * @desc Get authenticated user's profile
 * @route GET /api/users/profile
 * @access Private
 * (This might be redundant if authController.js also has a getProfile,
 * but kept for explicit user-specific profile management)
 */
exports.getUserProfile = async (req, res) => {
  try {
    // req.user is set by authMiddleware
    const user = await User.findById(req.user.id).select('-password'); // Exclude password
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.status(200).json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching user profile' });
  }
};

/**
 * @desc Update user profile
 * @route PUT /api/users/profile
 * @access Private
 */
exports.updateUserProfile = async (req, res) => {
  const { name, email, password, phoneNumber, addressLine1, addressLine2, city, state, postalCode } = req.body;

  try {
    let user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.name = name || user.name;
    user.email = email || user.email; // Consider re-verification if email changes

    // Update shipping address fields
    if (phoneNumber) user.phoneNumber = phoneNumber;
    if (addressLine1) user.addressLine1 = addressLine1;
    if (addressLine2) user.addressLine2 = addressLine2;
    if (city) user.city = city;
    if (state) user.state = state;
    if (postalCode) user.postalCode = postalCode;

    // Only update password if it's provided (STORE PLAIN TEXT)
    if (password) {
      // const salt = await bcrypt.genSalt(10); // REMOVE THIS LINE
      // user.password = await bcrypt.hash(password, salt); // REMOVE THIS LINE
      user.password = password; // Store plain text password
    }

    await user.save();

    res.status(200).json({ message: 'Profile updated successfully', user: user.toObject({ getters: true, virtuals: false, transform: (doc, ret) => { delete ret.password; return ret; } }) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error updating user profile' });
  }
};

/**
 * @desc Get a user by ID (for admin or specific purposes)
 * @route GET /api/users/:id
 * @access Private (Admin only, or restricted)
 */
exports.getUserById = async (req, res) => {
  try {
    // This route should be protected by an admin middleware
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.status(200).json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching user' });
  }
};
