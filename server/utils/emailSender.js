// server/utils/emailSender.js

// You need to install nodemailer:
// npm install nodemailer
const nodemailer = require('nodemailer');

// It's highly recommended to use environment variables for sensitive data
// like email credentials. Create a .env file in your server root
// and add these:
// EMAIL_USER=your_gmail_address@gmail.com
// EMAIL_PASS=your_gmail_app_password
// (If you have 2-Factor Authentication enabled, you'll need an App Password,
// not your regular Gmail password. See Google's documentation on App Passwords.)

/**
 * @desc Function to send an email using Nodemailer with Gmail SMTP.
 *
 * @param {string} to - The recipient's email address.
 * @param {string} subject - The subject of the email.
 * @param {string} text - The plain text content of the email.
 * @param {string} [html] - The HTML content of the email (optional).
 */
const sendEmail = async (to, subject, text, html) => {
  // Create a Nodemailer transporter using Gmail's SMTP
  const transporter = nodemailer.createTransport({
    service: 'gmail', // Use 'gmail' service for easy setup
    auth: {
      user: process.env.EMAIL_USER, // Your Gmail address from .env
      pass: process.env.EMAIL_PASS, // Your Gmail App Password from .env
    },
  });

  // Define mail options
  const mailOptions = {
    from: process.env.EMAIL_USER, // Sender address (should be your Gmail address)
    to: to,                      // Recipient address
    subject: subject,            // Subject line
    text: text,                  // Plain text body
    html: html || text,          // HTML body (falls back to text if html is not provided)
  };

  try {
    // Send the email
    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent: %s', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending email:', error);
    // Re-throw the error so it can be caught by the calling function (e.g., in otpController)
    throw new Error(`Failed to send email: ${error.message}`);
  }
};

module.exports = { sendEmail };
