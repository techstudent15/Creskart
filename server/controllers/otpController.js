// server/controllers/otpController.js

const OTP = require('../models/Otp'); // Corrected: Using 'Otp' for the file name
const Order = require('../models/Order'); // Assuming you have an Order model
const User = require('../models/User'); // Assuming you have a User model (to get customer email/phone)
const otpGenerator = require('../utils/otpGenerator'); // Utility for OTP generation
const emailSender = require('../utils/emailSender'); // Utility for sending emails (now configured for Gmail)
const { calculateCommission } = require('../utils/commissionCalculator'); // Import commission calculator
// const smsSender = require('../utils/smsSender'); // Placeholder utility for sending SMS (e.g., Twilio)

/**
 * @desc Generate and send OTP for user registration email verification
 * @route POST /api/otp/send-registration-otp
 * @access Public
 */
exports.sendRegistrationOtp = async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ message: 'Email is required to send OTP.' });
  }

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser && existingUser.isEmailVerified) {
      return res.status(400).json({ message: 'This email is already registered and verified.' });
    }

    const otpCode = otpGenerator.generateOTP();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // OTP valid for 5 minutes

    // Delete any old OTP for this email
    await OTP.deleteOne({ email: email });

    const newOtp = new OTP({
      email: email,
      otp: otpCode,
      expiresAt,
    });
    await newOtp.save();

    const subject = 'CRESKART Email Verification OTP';
    const emailText = `Your OTP for CRESKART email verification is: ${otpCode}. This OTP is valid for 5 minutes.`;
    await emailSender.sendEmail(email, subject, emailText);

    res.status(200).json({ message: 'OTP sent to your email for verification.' });

  } catch (error) {
    console.error('Error in sendRegistrationOtp:', error);
    res.status(500).json({ message: 'Server error sending registration OTP.' });
  }
};

/**
 * @desc Verify OTP for user registration email verification
 * @route POST /api/otp/verify-registration-otp
 * @access Public
 */
exports.verifyRegistrationOtp = async (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    return res.status(400).json({ success: false, message: 'Email and OTP are required for verification.' });
  }

  try {
    const storedOtp = await OTP.findOne({ email, otp });

    if (!storedOtp) {
      return res.status(400).json({ success: false, message: 'Invalid OTP or OTP already used/expired.' });
    }

    if (storedOtp.expiresAt < new Date()) {
      await OTP.deleteOne({ _id: storedOtp._id });
      return res.status(400).json({ success: false, message: 'OTP expired. Please request a new one.' });
    }

    let user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found for verification.' });
    }

    user.isEmailVerified = true;
    await user.save();

    await OTP.deleteOne({ _id: storedOtp._id });

    res.status(200).json({ success: true, message: 'Email verified successfully! You can now log in.' });

  } catch (error) {
    console.error('Error verifying registration OTP:', error);
    res.status(500).json({ success: false, message: 'Server error verifying registration OTP.' });
  }
};


/**
 * @desc Generate and send OTP for delivery confirmation
 * @route POST /api/otp/send-delivery-otp
 * @access Private (Seller or Admin)
 */
exports.sendDeliveryOtp = async (req, res) => {
  const { orderId } = req.body;

  try {
    const order = await Order.findById(orderId).populate('customerId', 'email phoneNumber');

    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    if (!req.user || !req.user.id) {
        return res.status(401).json({ message: 'Authentication required.' });
    }

    const isSellerOfProductInOrder = order.items.some(item => item.sellerId.toString() === req.user.id);
    const isAdmin = req.user.role === 'admin';

    if (!isSellerOfProductInOrder && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized to send OTP for this order.' });
    }

    if (order.deliveryStatus !== 'out_for_delivery') {
      return res.status(400).json({ message: 'OTP can only be sent for orders marked as "out for delivery".' });
    }

    const otpCode = otpGenerator.generateOTP();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await OTP.deleteOne({ orderId: order._id, userId: order.customerId._id });

    const newOtp = new OTP({
      orderId: order._id,
      userId: order.customerId._id,
      otp: otpCode,
      expiresAt,
    });
    await newOtp.save();

    const customerEmail = order.customerId.email;
    const customerPhoneNumber = order.customerId.phoneNumber; // Assuming this field exists

    const subject = 'CRESKART Delivery Confirmation OTP';
    const emailText = `Your OTP for CRESKART order ${order._id} is: ${otpCode}. This OTP is valid for 5 minutes. Please provide this to the delivery person.`;

    console.log(`Sending OTP ${otpCode} to customer ${customerEmail} (or ${customerPhoneNumber}) for order ${order._id}`);
    await emailSender.sendEmail(customerEmail, subject, emailText);
    // You can also add SMS sending logic here if smsSender is implemented
    // if (customerPhoneNumber) {
    //   await smsSender.sendSms(customerPhoneNumber, `Your CRESKART delivery OTP is: ${otpCode}`);
    // }

    res.status(200).json({ message: 'OTP sent to customer for delivery confirmation.' });

  } catch (error) {
    console.error('Error sending delivery OTP:', error);
    res.status(500).json({ message: 'Server error sending OTP.' });
  }
};

/**
 * @desc Verify OTP for delivery confirmation and update order status to 'delivered'
 * @route POST /api/otp/verify-delivery-otp
 * @access Private (Customer or Delivery Agent - would typically be customer)
 */
exports.verifyDeliveryOtp = async (req, res) => {
  const { orderId, otp } = req.body;
  const userId = req.user.id; // Assuming req.user.id is populated by authentication middleware

  if (!orderId || !otp) {
    return res.status(400).json({ message: 'Order ID and OTP are required.' });
  }

  try {
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    // Ensure the logged-in user is the customer of this order
    if (order.customerId.toString() !== userId) {
      return res.status(403).json({ message: 'Not authorized to verify OTP for this order.' });
    }

    const storedOtp = await OTP.findOne({ orderId, userId, otp });

    if (!storedOtp) {
      return res.status(400).json({ message: 'Invalid OTP or OTP already used/expired.' });
    }

    if (storedOtp.expiresAt < new Date()) {
      await OTP.deleteOne({ _id: storedOtp._id });
      return res.status(400).json({ message: 'OTP expired. Please request a new one.' });
    }

    // Update order status
    order.deliveryStatus = 'delivered';
    order.deliveredAt = new Date();
    // Assuming sellerPayoutStatus is a field on the order to track payout
    order.sellerPayoutStatus = 'pending'; // Set to pending initially, then update after calculation
    await order.save();

    // Delete the OTP after successful verification
    await OTP.deleteOne({ _id: storedOtp._id });

    res.status(200).json({ message: 'Delivery confirmed successfully!', order });

    console.log(`Triggering payout process for order ${order._id}`);

    // Calculate and process payouts for each seller in the order
    const sellerItems = {};
    order.items.forEach(item => {
        const sellerId = item.sellerId.id; // Use item.sellerId.id to get the string representation
        if (!sellerItems[sellerId]) {
            sellerItems[sellerId] = [];
        }
        sellerItems[sellerId].push(item);
    });

    for (const sellerId in sellerItems) {
        const itemsForThisSeller = sellerItems[sellerId];
        const totalAmountForSellerItems = itemsForThisSeller.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const { commissionAmount, netPayoutAmount } = calculateCommission(totalAmountForSellerItems);

        console.log(`Payout for Seller ${sellerId}: Gross $${totalAmountForSellerItems.toFixed(2)}, Commission $${commissionAmount.toFixed(2)}, Net $${netPayoutAmount.toFixed(2)}`);

        // Here, you would typically update a Seller's balance or create a payout record
        // For demonstration, we'll just log and assume a successful payout.
        // In a real application, this would involve more complex financial logic.

        // You might want to update the order's sellerPayoutStatus for this specific seller
        // or have a separate payout model. For simplicity, if all items are delivered,
        // we can assume the overall order payout status can be marked.
        // If you have multiple sellers for one order, you might need a more granular status.
    }
    // After all seller payouts are processed (or initiated), update the order's overall payout status
    order.sellerPayoutStatus = 'paid'; // Or 'partially_paid' if some sellers are pending
    await order.save(); // Save the order again to reflect the payout status update

  } catch (error) {
    console.error('Error verifying delivery OTP:', error);
    res.status(500).json({ message: 'Server error verifying OTP.' });
  }
};
