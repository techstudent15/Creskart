// server/routes/authRoutes.js

const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController'); // Import auth controller
const { protect } = require('../middleware/authMiddleware'); // Import auth middleware for protected routes

/**
 * @desc Authentication Routes
 * These routes handle user registration, login, and profile management.
 */

// Register a new user
// POST /api/auth/register
router.post('/register', authController.registerUser);

// Authenticate user & get token
// POST /api/auth/login
router.post('/login', authController.loginUser);

// Get authenticated user profile
// GET /api/auth/profile
router.get('/profile', protect, authController.getProfile);

// Request password reset (send email/OTP)
// POST /api/auth/forgot-password
router.post('/forgot-password', authController.requestPasswordReset);

// You would also need a route for actual password reset:
// router.post('/reset-password/:token', authController.resetPassword);

module.exports = router;
