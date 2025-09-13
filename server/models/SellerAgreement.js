// server/models/SellerAgreement.js

const mongoose = require('mongoose');

const SellerAgreementSchema = mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User', // Reference to the User model (the seller)
      unique: true, // A seller should only have one agreement record
    },
    agreed: {
      type: Boolean,
      required: true,
      default: false,
    },
    agreedAt: {
      type: Date,
    },
    termsVersion: { // Optional: to track which version of terms they agreed to
      type: String,
      default: '1.0', // Example version
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt timestamps automatically
  }
);

const SellerAgreement = mongoose.model('SellerAgreement', SellerAgreementSchema);

module.exports = SellerAgreement;
