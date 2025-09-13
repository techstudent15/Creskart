// server/controllers/orderController.js

const Order = require('../models/Order'); // Assuming you have an Order model
const User = require('../models/User');   // Assuming you have a User model (for customer/seller details)
const OTP = require('../models/Otp');     // Assuming you have an OTP model for delivery confirmation
const otpGenerator = require('../utils/otpGenerator'); // Utility for OTP generation
 // Placeholder utility for sending emails/SMS (e.g., Nodemailer, Twilio)

/**
 * @desc Create a new order
 * @route POST /api/orders
 * @access Private (Customer after successful payment)
 * Note: This route is typically called by the payment verification step, not directly by frontend.
 */
exports.createOrder = async (req, res) => {
  const { items, totalAmount, shippingAddress, paymentStatus, razorpayOrderId, razorpayPaymentId } = req.body;
  const customerId = req.user.id; // Customer ID from authenticated user token

  // Basic validation
  if (!items || items.length === 0 || !totalAmount || !shippingAddress || !paymentStatus) {
    return res.status(400).json({ message: 'Missing required order fields' });
  }

  try {
    const order = new Order({
      customerId,
      items,
      totalAmount,
      shippingAddress,
      paymentStatus,
      deliveryStatus: 'processing', // Initial delivery status
      razorpayOrderId,
      razorpayPaymentId,
    });

    await order.save();

    res.status(201).json({
      message: 'Order created successfully',
      order,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error during order creation' });
  }
};

/**
 * @desc Get all orders for the authenticated customer
 * @route GET /api/orders/my-orders
 * @access Private (Customer only)
 */
exports.getOrdersForCustomer = async (req, res) => {
  try {
    const orders = await Order.find({ customerId: req.user.id }).sort({ orderDate: -1 });
    res.status(200).json(orders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching customer orders' });
  }
};

/**
 * @desc Get orders relevant to a specific seller (orders containing their products)
 * @route GET /api/orders/seller-orders/:sellerId
 * @access Private (Seller or Admin only)
 */
exports.getOrdersForSeller = async (req, res) => {
  try {
    // Ensure the authenticated user is either the seller themselves or an admin
    if (req.user.id !== req.params.sellerId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to view these orders' });
    }

    // Find orders where at least one item's sellerId matches the requested sellerId
    // This assumes your OrderItem schema includes sellerId or you can populate it.
    // For simplicity, this example assumes `items` in Order model might contain product details including sellerId.
    // A more robust solution might involve a lookup or pre-aggregation.
    const orders = await Order.find({
      'items.sellerId': req.params.sellerId // Assuming each item in the order has a sellerId
    }).sort({ orderDate: -1 });

    res.status(200).json(orders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching seller orders' });
  }
};

/**
 * @desc Get a single order by ID
 * @route GET /api/orders/:id
 * @access Private (Customer, Seller if their product, or Admin)
 */
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Authorization check:
    // 1. Is it the customer who placed the order?
    // 2. Is it a seller whose product is in the order?
    // 3. Is it an admin?
    const isCustomer = order.customerId.toString() === req.user.id;
    const isSellerOfProductInOrder = order.items.some(item => item.sellerId.toString() === req.user.id);
    const isAdmin = req.user.role === 'admin';

    if (!isCustomer && !isSellerOfProductInOrder && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized to view this order' });
    }

    res.status(200).json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching order' });
  }
};

/**
 * @desc Update the delivery status of an order
 * @route PATCH /api/orders/:id/delivery-status
 * @access Private (Seller or Admin)
 */
exports.updateDeliveryStatus = async (req, res) => {
  const { status } = req.body; // e.g., 'shipped', 'out_for_delivery', 'delivered', 'cancelled'

  // Validate status
  const validStatuses = ['processing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ message: 'Invalid delivery status provided' });
  }

  try {
    let order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Authorization: Only sellers whose products are in the order, or an admin can update status
    const isSellerOfProductInOrder = order.items.some(item => item.sellerId.toString() === req.user.id);
    const isAdmin = req.user.role === 'admin';

    if (!isSellerOfProductInOrder && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized to update this order status' });
    }

    order.deliveryStatus = status;
    await order.save();

    res.status(200).json({ message: `Delivery status updated to ${status}`, order });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error updating delivery status' });
  }
};

/**
 * @desc Send OTP for delivery confirmation
 * @route POST /api/orders/:id/send-otp
 * @access Private (Seller or Admin)
 */
exports.sendDeliveryOtp = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('customerId', 'email phoneNumber'); // Populate customer details

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Authorization: Only sellers whose products are in the order, or an admin can send OTP
    const isSellerOfProductInOrder = order.items.some(item => item.sellerId.toString() === req.user.id);
    const isAdmin = req.user.role === 'admin';

    if (!isSellerOfProductInOrder && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized to send OTP for this order' });
    }

    // Ensure order is in a state where OTP is relevant (e.g., 'out_for_delivery')
    if (order.deliveryStatus !== 'out_for_delivery') {
      return res.status(400).json({ message: 'OTP can only be sent for orders out for delivery.' });
    }

    const otpCode = otpGenerator.generateOTP(); // Generate a 6-digit OTP
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // OTP valid for 10 minutes

    // Save OTP to database
    // Delete any existing OTP for this order/customer first to prevent conflicts
    await OTP.deleteOne({ orderId: order._id, userId: order.customerId });
    const newOtp = new OTP({
      orderId: order._id,
      userId: order.customerId,
      otp: otpCode,
      expiresAt,
    });
    await newOtp.save();

    // Send OTP to customer (via email or SMS)
    // This is a placeholder. You need to integrate a real email/SMS service here.
    const customerEmail = order.customerId.email;
    const customerPhoneNumber = order.customerId.phoneNumber; // Assuming phoneNumber is in User model
    const subject = 'CRESKART Delivery Confirmation OTP';
    const text = `Your OTP for CRESKART order ${order._id} is: ${otpCode}. This OTP is valid for 10 minutes.`;

    // await emailSender.sendEmail(customerEmail, subject, text);
    // await smsSender.sendSMS(customerPhoneNumber, text); // If you implement SMS

    console.log(`OTP sent to ${customerEmail} (or ${customerPhoneNumber}): ${otpCode}`);

    res.status(200).json({ message: 'OTP sent to customer for delivery confirmation.' });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error sending OTP' });
  }
};

/**
 * @desc Verify OTP for delivery confirmation
 * @route POST /api/orders/:id/verify-otp
 * @access Private (Customer or Delivery Agent - would need separate auth or public endpoint with orderId/customerId)
 */
exports.verifyDeliveryOtp = async (req, res) => {
  const { otp } = req.body;
  const orderId = req.params.id;
  const userId = req.user.id; // Assuming the customer is logged in and verifying

  try {
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Ensure the verifying user is the customer for this order
    if (order.customerId.toString() !== userId) {
      return res.status(403).json({ message: 'Not authorized to verify OTP for this order.' });
    }

    const storedOtp = await OTP.findOne({ orderId, userId, otp });

    if (!storedOtp) {
      return res.status(400).json({ message: 'Invalid OTP or OTP expired.' });
    }

    if (storedOtp.expiresAt < new Date()) {
      await OTP.deleteOne({ _id: storedOtp._id }); // Clean up expired OTP
      return res.status(400).json({ message: 'OTP expired. Please request a new one.' });
    }

    // OTP is valid, confirm delivery
    order.deliveryStatus = 'delivered';
    await order.save();

    await OTP.deleteOne({ _id: storedOtp._id }); // Delete OTP after successful verification

    res.status(200).json({ message: 'Delivery confirmed successfully!', order });

    // After successful delivery, trigger payout logic for seller(s)
    // This would typically involve a separate service/queue for payouts
    console.log(`--- Placeholder: Trigger payout for seller(s) of order ${order._id} here ---`);
    // Example: initiatePayoutService.processPayout(order._id);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error verifying OTP' });
  }
};

/**
 * @desc Initiate payout for a delivered order
 * @route POST /api/orders/:id/initiate-payout
 * @access Private (Admin or automated system)
 */
exports.initiatePayout = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // This should ideally be triggered by an automated system or an admin.
    // For now, we'll allow an admin to trigger it.
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to initiate payouts.' });
    }

    if (order.deliveryStatus !== 'delivered') {
      return res.status(400).json({ message: 'Payout can only be initiated for delivered orders.' });
    }

    if (order.sellerPayoutStatus === 'paid') { // Assuming a payout status field on Order model
      return res.status(400).json({ message: 'Payout already processed for this order.' });
    }

    // Implement actual payout logic here (e.g., RazorpayX, Stripe Connect)
    // Calculate commission (10% for CRESKART)
    const commissionRate = 0.10;
    const grossAmount = order.totalAmount;
    const commissionAmount = grossAmount * commissionRate;
    const netPayoutAmount = grossAmount - commissionAmount;

    // Iterate through order items to find unique sellers and their respective earnings
    const sellerPayouts = {};
    for (const item of order.items) {
      const sellerId = item.sellerId.toString();
      const itemNetPrice = item.price * item.quantity * (1 - commissionRate);
      sellerPayouts[sellerId] = (sellerPayouts[sellerId] || 0) + itemNetPrice;
    }

    console.log(`--- Placeholder: Processing payout for Order ID: ${order._id} ---`);
    console.log(`CRESKART Commission: $${commissionAmount.toFixed(2)}`);
    console.log('Seller Payouts:', sellerPayouts);
    // Example: Call RazorpayX Payout API for each seller in sellerPayouts
    // await razorpayXService.createPayout(sellerId, netPayoutAmount, bankDetails);

    order.sellerPayoutStatus = 'paid'; // Update status after successful payout
    await order.save();

    res.status(200).json({
      message: 'Payout initiated successfully for delivered order.',
      orderId: order._id,
      commission: commissionAmount.toFixed(2),
      sellerPayouts,
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error initiating payout' });
  }
};
