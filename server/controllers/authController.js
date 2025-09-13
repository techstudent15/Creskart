// server/controllers/authController.js

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const jwtConfig = require('../config/jwt');
const otpController = require('./otpController');

/**
 * @desc Register a new user (or prepare for verification if already exists unverified)
 * @route POST /api/auth/register
 * @access Public
 */
exports.registerUser = async (req, res) => {
  const { name, email, password, role } = req.body; // 'name' and 'role' are destructured here

  // Basic validation for all required fields
  if (!name || !email || !password || !role) {
    return res.status(400).json({ message: 'Please enter all fields' });
  }

  // NEW: Email domain validation for registration
  if (!email.endsWith('@crescent.education')) {
    return res.status(400).json({ message: 'Only students and faculty of Crescent should access it. Please use your @crescent.education email.' });
  }

  try {
    let user = await User.findOne({ email });

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    if (user) {
      if (user.isEmailVerified) {
        // User already exists and is verified, so they cannot register again.
        return res.status(400).json({ message: 'An account with this email already exists and is verified.' });
      } else {
        // User exists but is NOT verified. Update their details and resend OTP.
        user.name = name; // Update name in case it changed
        user.password = hashedPassword;
        user.role = role; // Use the provided 'role' directly
        await user.save();
        console.log(`Existing unverified user ${email} updated. Resending OTP.`);
      }
    } else {
      // User does not exist, create a new unverified one.
      user = new User({
        name,
        email,
        password: hashedPassword,
        role: role, // Use the provided 'role' directly, no default 'customer'
        isEmailVerified: false, // IMPORTANT: User is unverified initially
      });
      await user.save();
      console.log(`New unverified user created: ${email}.`);
    }

    // After ensuring the user record exists (either new or updated unverified), send the OTP.
    // The otpController will send the final response (200 OK) for this request.
    await otpController.sendRegistrationOtp({ body: { email: user.email } }, res);

  } catch (error) {
    console.error('Server error during registration:', error);
    // Handle specific error for duplicate email if user is already verified
    if (error.code === 11000 && error.keyPattern && error.keyPattern.email) {
        return res.status(400).json({ message: 'An account with this email already exists.' });
    }
    res.status(500).json({ message: 'Server error during registration' });
  }
};

/**
 * @desc Authenticate user & get token
 * @route POST /api/auth/login
 * @access Public
 */
exports.loginUser = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Please enter all fields' });
  }

  // NEW: Email domain validation for login
  if (!email.endsWith('@crescent.education')) {
    return res.status(400).json({ message: 'This Service is exclusively available to Crescent students and faculty members. Please sign up with your institutional @crescent.education email ID. ' });
  }

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' }); // Generic message for security
    }

    // Check if email is verified
    if (!user.isEmailVerified) {
      return res.status(401).json({ message: 'Email not verified. Please verify your email to log in.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' }); // Generic message for security
    }

    const token = jwt.sign({ id: user._id, role: user.role }, jwtConfig.secret, {
      expiresIn: jwtConfig.expiresIn,
    });

    res.status(200).json({
      message: 'Logged in successfully',
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Server error during login:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
};

/**
 * @desc Get authenticated user profile
 * @route GET /api/auth/profile
 * @access Private
 */
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.status(200).json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching profile' });
  }
};

/**
 * @desc Request password reset (send email/OTP)
 * @route POST /api/auth/forgot-password
 * @access Public
 */
exports.requestPasswordReset = async (req, res) => {
  const { email } = req.body;

  try {
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(200).json({ message: 'If an account with that email exists, a password reset link has been sent.' });
    }

    console.log(`Password reset requested for: ${email}`);
    console.log('--- Placeholder: Send actual reset link/OTP via email service here ---');

    res.status(200).json({ message: 'If an account with that email exists, a password reset link has been sent.' });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error during password reset request' });
  }
};
