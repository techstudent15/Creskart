// server/controllers/paymentController.js

const Razorpay = require('razorpay');
const crypto = require('crypto'); // Node.js built-in module for cryptographic functions
const Order = require('../models/Order'); // Assuming you have an Order model
const razorpayConfig = require('../config/razorpay'); // Import Razorpay configuration

// Initialize Razorpay instance
const instance = new Razorpay({
  key_id: razorpayConfig.key_id,
  key_secret: razorpayConfig.key_secret,
});

/**
 * @desc Create a Razorpay order
 * @route POST /api/payments/create-order
 * @access Private (Authenticated User)
 */
exports.createRazorpayOrder = async (req, res) => {
  const { items, totalAmount, shippingAddress } = req.body;
  const customerId = req.user.id; // Get customer ID from authenticated user

  if (!items || items.length === 0 || !totalAmount || !shippingAddress) {
    return res.status(400).json({ message: 'Missing required order details for payment.' });
  }

  try {
    // Create a new order document in your database first with 'pending_payment' status
    // This allows you to link the Razorpay order to your internal order.
    const order = new Order({
      customerId,
      items,
      totalAmount,
      shippingAddress,
      paymentStatus: 'pending', // Set initial payment status
      deliveryStatus: 'processing', // Initial delivery status
      // You might want to store more details about the items here, e.g., sellerId for each item
      // to facilitate future payouts.
    });
    await order.save();

    // Prepare Razorpay order options
    const options = {
      amount: Math.round(totalAmount * 100), // amount in the smallest currency unit (e.g., paise for INR)
      currency: 'INR', // Assuming INR. Change if your app supports other currencies
      receipt: order._id.toString(), // Use your internal order ID as receipt
      payment_capture: 1, // 1 for automatic capture
    };

    // Create order with Razorpay
    const razorpayOrder = await instance.orders.create(options);

    // Update your internal order with Razorpay order ID
    order.razorpayOrderId = razorpayOrder.id;
    await order.save();

    res.status(200).json({
      orderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      message: 'Razorpay order created successfully',
      internalOrderId: order._id, // Send your internal order ID back to frontend
    });

  } catch (error) {
    console.error('Error creating Razorpay order:', error);
    res.status(500).json({ message: 'Failed to create Razorpay order.', error: error.message });
  }
};

/**
 * @desc Verify Razorpay payment signature and update order status
 * @route POST /api/payments/verify-payment
 * @access Private (Authenticated User, called after Razorpay callback)
 * This is a critical security step.
 */
exports.verifyPayment = async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId: internalOrderId } = req.body;

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !internalOrderId) {
    return res.status(400).json({ success: false, message: 'Missing payment verification details.' });
  }

  try {
    // 1. Find the internal order
    const order = await Order.findById(internalOrderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Internal order not found.' });
    }

    // 2. Construct the signature string
    const body = razorpay_order_id + '|' + razorpay_payment_id;

    // 3. Generate expected signature using HMAC-SHA256
    const expectedSignature = crypto
      .createHmac('sha256', razorpayConfig.key_secret)
      .update(body.toString())
      .digest('hex');

    // 4. Compare generated signature with received signature
    const isAuthentic = expectedSignature === razorpay_signature;

    if (isAuthentic) {
      // Payment is authentic, update order status
      order.paymentStatus = 'paid';
      order.razorpayPaymentId = razorpay_payment_id; // Store payment ID
      // order.deliveryStatus might remain 'processing' or move to 'confirmed'
      await order.save();

      res.status(200).json({
        success: true,
        message: 'Payment verified successfully. Order placed!',
        orderId: order._id,
      });
    } else {
      // Payment is not authentic, update order status to failed
      order.paymentStatus = 'failed';
      await order.save();
      res.status(400).json({ success: false, message: 'Payment verification failed. Signature mismatch.' });
    }

  } catch (error) {
    console.error('Error verifying payment:', error);
    res.status(500).json({ success: false, message: 'Server error during payment verification.', error: error.message });
  }
};
