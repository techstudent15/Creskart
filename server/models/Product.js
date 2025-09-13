// server/models/Product.js

const mongoose = require('mongoose');

const ProductSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0, // Price cannot be negative
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    imageUrl: {
      type: String,
      required: true,
    },
    sellerId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User', // Reference to the User model (the seller)
    },
    status: {
      type: String,
      required: true,
      enum: ['pending', 'approved', 'rejected'], // Product approval status
      default: 'pending',
    },
    // You might add fields like:
    // stock: { type: Number, required: true, default: 0 },
    // brand: { type: String },
    // ratings: [{ userId: mongoose.Schema.Types.ObjectId, rating: Number, comment: String }],
    // averageRating: { type: Number, default: 0 },
    // numReviews: { type: Number, default: 0 },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt timestamps automatically
  }
);

const Product = mongoose.model('Product', ProductSchema);

module.exports = Product;
