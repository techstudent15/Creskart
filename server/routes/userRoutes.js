// server/routes/userRoutes.js

const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController'); // Import user controller
const { protect } = require('../middleware/authMiddleware'); // For authentication
const { authorize } = require('../middleware/roleMiddleware'); // For role-based authorization

/**
 * @desc User Routes
 * These routes handle user profile management.
 */

// Get authenticated user's profile
// GET /api/users/profile
router.get('/profile', protect, userController.getUserProfile);

// Update user profile
// PUT /api/users/profile
router.put('/profile', protect, userController.updateUserProfile);

// Get a user by ID (Admin only)
// GET /api/users/:id
router.get('/:id', protect, authorize(['admin']), userController.getUserById);

module.exports = router;
