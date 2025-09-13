// server/models/Order.js

const mongoose = require('mongoose');

const OrderSchema = mongoose.Schema(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User', // Reference to the User model
    },
    items: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          required: true,
          ref: 'Product', // Reference to the Product model
        },
        name: { type: String, required: true },
        quantity: { type: Number, required: true, default: 1 },
        price: { type: Number, required: true },
        imageUrl: { type: String, required: true },
        sellerId: { // Store seller ID per item for commission/payout tracking
          type: mongoose.Schema.Types.ObjectId,
          required: true,
          ref: 'User',
        },
      },
    ],
    shippingAddress: {
      fullName: { type: String, required: true },
      addressLine1: { type: String, required: true },
      addressLine2: { type: String },
      city: { type: String, required: true },
      state: { type: String, required: true },
      postalCode: { type: String, required: true },
      phoneNumber: { type: String, required: true },
    },
    totalAmount: {
      type: Number,
      required: true,
      default: 0.0,
    },
    paymentStatus: {
      type: String,
      required: true,
      enum: ['pending', 'paid', 'failed', 'refunded'], // Payment status
      default: 'pending',
    },
    deliveryStatus: {
      type: String,
      required: true,
      enum: ['processing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'], // Delivery status
      default: 'processing',
    },
    razorpayOrderId: { // Store Razorpay order ID for payment verification
      type: String,
    },
    razorpayPaymentId: { // Store Razorpay payment ID after successful payment
      type: String,
    },
    sellerPayoutStatus: { // To track if seller has been paid for this order
        type: String,
        enum: ['pending', 'paid'],
        default: 'pending',
    },
    deliveredAt: { // Timestamp for when the order was delivered
      type: Date,
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt timestamps automatically
  }
);

const Order = mongoose.model('Order', OrderSchema);

module.exports = Order;
