// server/models/Payment.js

const mongoose = require('mongoose');

const PaymentSchema = mongoose.Schema(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'Order', // Reference to the Order model
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User', // Reference to the User model (the customer who made the payment)
    },
    razorpayOrderId: {
      type: String,
      required: true,
    },
    razorpayPaymentId: {
      type: String,
      required: true,
    },
    razorpaySignature: { // Stored for verification purposes (though often verified on backend and not stored long-term)
      type: String,
    },
    amount: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      required: true,
      default: 'INR', // Assuming INR as default currency
    },
    status: {
      type: String,
      required: true,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
    },
    method: { // e.g., 'card', 'upi', 'netbanking'
      type: String,
    },
    // You might add more details from Razorpay's response here
    // e.g., bank, wallet, vpa, etc.
  },
  {
    timestamps: true, // Adds createdAt and updatedAt timestamps automatically
  }
);

const Payment = mongoose.model('Payment', PaymentSchema);

module.exports = Payment;
