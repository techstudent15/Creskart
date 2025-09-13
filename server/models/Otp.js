// server/models/Otp.js

const mongoose = require('mongoose');

const Otp = mongoose.models.OTP || mongoose.model('OTP', new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false, // This will be null for registration OTPs
  },
  email: {
    type: String,
    required: true,
    unique: false,
  },
  otp: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 300, // MongoDB TTL index to auto-delete after 5 minutes
  },
  expiresAt: {
    type: Date,
    required: true,
  },
}, { collection: 'otps' }));

module.exports = Otp;