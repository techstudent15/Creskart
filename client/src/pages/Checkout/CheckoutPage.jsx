// client/src/pages/Checkout/CheckoutPage.jsx

import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Container,
  Paper,
  Button,
  Grid,
  TextField,
  Divider,
  List,
  ListItem,
  ListItemText,
  useTheme,
  Alert,
  AlertTitle,
  CircularProgress,
  CardMedia,
} from '@mui/material';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import PaymentIcon from '@mui/icons-material/Payment';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import { useNavigate } from 'react-router-dom';

import { useCart } from '../../contexts/CartContext';
import { useAuth } from '../../contexts/AuthContext';
import useForm from '../../hooks/useForm'; // Custom hook for form management
import paymentService from '../../services/paymentService'; // Service for payment API calls
import LoadingSpinner from '../../components/Common/LoadingSpinner'; // Re-using common spinner
import AlertDialog from '../../components/Common/AlertDialog'; // Re-using common alert dialog
import { formatPrice } from '../../utils/helper'; // Import formatPrice
import { API_BASE_URL } from '../../utils/constants'; // Import API_BASE_URL

/**
 * @typedef {Object} ShippingAddress
 * @property {string} fullName
 * @property {string} addressLine1
 * @property {string} addressLine2
 * @property {string} city
 * @property {string} state
 * @property {string} postalCode
 * @property {string} phoneNumber
 */

/**
 * CheckoutPage component handles the checkout process.
 * It displays cart summary, collects shipping address, and integrates with Razorpay for payment.
 */
const CheckoutPage = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { cartItems, cartTotal, clearCart } = useCart(); // Get cart items and total from CartContext
  const { user, isAuthenticated, isLoading: authLoading } = useAuth(); // Get user info from AuthContext

  const [isProcessingPayment, setIsProcessingPayment] = useState(false); // State for payment processing
  const [paymentSuccess, setPaymentSuccess] = useState(false); // State for payment success
  const [paymentError, setPaymentError] = useState(null); // State for payment errors
  const [dialogOpen, setDialogOpen] = useState(false); // State for AlertDialog visibility
  const [dialogMessage, setDialogMessage] = useState(''); // Message for AlertDialog

  // Initial values for the shipping address form
  const initialShippingValues = {
    fullName: user?.name || '', // Pre-fill with user's name if available
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    postalCode: '',
    phoneNumber: '',
  };

  // Validation function for the shipping address form
  const validateShipping = (values) => {
    const errors = {};
    if (!values.fullName) errors.fullName = 'Full Name is required';
    if (!values.addressLine1) errors.addressLine1 = 'Address Line 1 is required';
    if (!values.city) errors.city = 'City is required';
    if (!values.state) errors.state = 'State is required';
    if (!values.postalCode) errors.postalCode = 'Postal Code is required';
    else if (!/^\d{6}$/.test(values.postalCode)) errors.postalCode = 'Invalid Postal Code (6 digits)';
    if (!values.phoneNumber) errors.phoneNumber = 'Phone Number is required';
    else if (!/^\d{10}$/.test(values.phoneNumber)) errors.phoneNumber = 'Invalid Phone Number (10 digits)';
    return errors;
  };

  // Use the custom useForm hook for shipping address
  const {
    values: shippingValues,
    errors: shippingErrors,
    handleChange: handleShippingChange,
    handleSubmit: handleShippingSubmit,
  } = useForm(initialShippingValues, validateShipping);

  // Redirect if cart is empty or user is not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/login', { state: { from: '/checkout' } }); // Redirect to login, remember original path
    } else if (!authLoading && isAuthenticated && cartItems.length === 0 && !paymentSuccess) {
      navigate('/cart'); // Redirect to cart if it's empty and not a successful payment redirect
    }
  }, [cartItems, isAuthenticated, authLoading, navigate, paymentSuccess]);

  // Load Razorpay script dynamically
  useEffect(() => {
    const loadRazorpayScript = () => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      document.body.appendChild(script);
      return () => {
        document.body.removeChild(script);
      };
    };

    if (cartItems.length > 0 && isAuthenticated) {
      const cleanup = loadRazorpayScript();
      return cleanup;
    }
  }, [cartItems.length, isAuthenticated]);

  /**
   * Initiates the Razorpay payment process.
   */
  const handlePayment = async () => {
    // First, validate shipping address
    handleShippingSubmit(null, async (validatedShippingValues) => { // Pass null for event, and a callback
      if (cartItems.length === 0) {
        setPaymentError('Your cart is empty. Please add items before checking out.');
        setDialogOpen(true);
        return;
      }

      setIsProcessingPayment(true);
      setPaymentError(null);

      try {
        // 1. Create an order on your backend
        const orderData = {
          items: cartItems.map(item => ({
            productId: item._id,
            quantity: item.quantity,
            price: item.price,
            sellerId: item.sellerId, // Ensure sellerId is passed for order processing
          })),
          totalAmount: cartTotal,
          shippingAddress: validatedShippingValues, // Use validated values
        };

        const razorpayOrder = await paymentService.createRazorpayOrder(orderData);

        if (!razorpayOrder || !razorpayOrder.id) {
          throw new Error('Failed to create Razorpay order on backend.');
        }

        // 2. Open Razorpay checkout popup
        const options = {
          key: process.env.REACT_APP_RAZORPAY_KEY_ID || 'rzp_test_YOUR_KEY_ID', // Replace with your actual Razorpay Key ID
          amount: razorpayOrder.amount, // Amount in paise/cents
          currency: razorpayOrder.currency,
          name: 'CRESKART',
          description: 'Purchase on CRESKART',
          order_id: razorpayOrder.id, // This is the order ID created on your backend
          handler: async function (response) {
            // This function is called on successful payment
            setIsProcessingPayment(true); // Keep processing state true while verifying
            try {
              // 3. Verify payment on your backend
              const verificationResult = await paymentService.verifyPayment({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                orderId: razorpayOrder.internalOrderId, // Use internalOrderId from your backend response
              });

              if (verificationResult.success) {
                setPaymentSuccess(true);
                clearCart(); // Clear cart on successful payment
                setDialogMessage('Payment successful! Your order has been placed.');
                setDialogOpen(true);
                // Optionally navigate to an order confirmation page
                navigate('/user/order-history', { state: { orderId: verificationResult.orderId } });
              } else {
                throw new Error(verificationResult.message || 'Payment verification failed.');
              }
            } catch (verifyErr) {
              console.error('Payment verification error:', verifyErr);
              setPaymentError(verifyErr.message || 'Payment verification failed. Please contact support.');
              setDialogMessage(verifyErr.message || 'Payment verification failed. Please contact support.');
              setDialogOpen(true);
            } finally {
              setIsProcessingPayment(false);
            }
          },
          prefill: {
            name: user?.name || shippingValues.fullName,
            email: user?.email || '',
            contact: shippingValues.phoneNumber,
          },
          theme: {
            color: theme.palette.secondary.main, // Use yellow for Razorpay theme
          },
        };

        const rzp1 = new window.Razorpay(options);
        rzp1.on('payment.failed', function (response) {
          console.error('Razorpay payment failed:', response.error);
          setPaymentError(response.error.description || 'Payment failed. Please try again.');
          setDialogMessage(response.error.description || 'Payment failed. Please try again.');
          setDialogOpen(true);
          setIsProcessingPayment(false);
        });
        rzp1.open();

      } catch (err) {
        console.error('Checkout error:', err);
        setPaymentError(err.response?.data?.message || 'An error occurred during checkout. Please try again.');
        setDialogMessage(err.response?.data?.message || 'An error occurred during checkout. Please try again.');
        setDialogOpen(true);
        setIsProcessingPayment(false);
      }
    });
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setPaymentError(null);
    if (paymentSuccess) {
      navigate('/user/order-history');
    }
  };

  if (authLoading) {
    return <LoadingSpinner fullScreen message="Checking authentication..." />;
  }

  if (!isAuthenticated) {
    return (
      <Container maxWidth="md" sx={{ mt: 5, textAlign: 'center' }}>
        <Typography variant="h6" color="text.secondary">
          Redirecting to login...
        </Typography>
        <CircularProgress sx={{ mt: 2 }} />
      </Container>
    );
  }

  if (cartItems.length === 0 && !paymentSuccess) {
    return (
      <Container maxWidth="md" sx={{ mt: 5, textAlign: 'center' }}>
        <Typography variant="h6" color="text.secondary">
          Your cart is empty. Redirecting to products...
        </Typography>
        <CircularProgress sx={{ mt: 2 }} />
      </Container>
    );
  }

  // Placeholder image if product.imageUrl is not provided or fails to load
  // Adjusted placeholder colors for better contrast on black theme
  const placeholderImageUrl = `https://placehold.co/80x80/${theme.palette.background.paper.substring(1)}/${theme.palette.text.primary.substring(1)}?text=No+Image`;

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom sx={{ color: theme.palette.text.primary, fontWeight: 'bold' }}>
        Checkout
      </Typography>

      <Grid container spacing={4}>
        {/* Shipping Address Form */}
        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 3, borderRadius: theme.shape.borderRadius }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <LocalShippingIcon color="secondary" sx={{ mr: 1 }} /> {/* Icon color yellow */}
              <Typography variant="h6" sx={{ color: theme.palette.text.primary }}> {/* Text color white */}
                Shipping Address
              </Typography>
            </Box>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Full Name"
                  name="fullName"
                  value={shippingValues.fullName}
                  onChange={handleShippingChange}
                  error={!!shippingErrors.fullName}
                  helperText={shippingErrors.fullName}
                  variant="outlined"
                  size="small"
                  sx={{ borderRadius: theme.shape.borderRadius }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Address Line 1"
                  name="addressLine1"
                  value={shippingValues.addressLine1}
                  onChange={handleShippingChange}
                  error={!!shippingErrors.addressLine1}
                  helperText={shippingErrors.addressLine1}
                  variant="outlined"
                  size="small"
                  sx={{ borderRadius: theme.shape.borderRadius }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Address Line 2 (Optional)"
                  name="addressLine2"
                  value={shippingValues.addressLine2}
                  onChange={handleShippingChange}
                  variant="outlined"
                  size="small"
                  sx={{ borderRadius: theme.shape.borderRadius }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="City"
                  name="city"
                  value={shippingValues.city}
                  onChange={handleShippingChange}
                  error={!!shippingErrors.city}
                  helperText={shippingErrors.city}
                  variant="outlined"
                  size="small"
                  sx={{ borderRadius: theme.shape.borderRadius }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="State"
                  name="state"
                  value={shippingValues.state}
                  onChange={handleShippingChange}
                  error={!!shippingErrors.state}
                  helperText={shippingErrors.state}
                  variant="outlined"
                  size="small"
                  sx={{ borderRadius: theme.shape.borderRadius }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Postal Code"
                  name="postalCode"
                  value={shippingValues.postalCode}
                  onChange={handleShippingChange}
                  error={!!shippingErrors.postalCode}
                  helperText={shippingErrors.postalCode}
                  variant="outlined"
                  size="small"
                  sx={{ borderRadius: theme.shape.borderRadius }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Phone Number"
                  name="phoneNumber"
                  value={shippingValues.phoneNumber}
                  onChange={handleShippingChange}
                  error={!!shippingErrors.phoneNumber}
                  helperText={shippingErrors.phoneNumber}
                  variant="outlined"
                  size="small"
                  sx={{ borderRadius: theme.shape.borderRadius }}
                />
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        {/* Order Summary and Payment */}
        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 3, borderRadius: theme.shape.borderRadius }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <PaymentIcon color="secondary" sx={{ mr: 1 }} /> {/* Icon color yellow */}
              <Typography variant="h6" sx={{ color: theme.palette.text.primary }}> {/* Text color white */}
                Order Summary & Payment
              </Typography>
            </Box>
            <List dense>
              {cartItems.map((item) => (
                <ListItem key={item._id} sx={{ py: 1 }}>
                  <CardMedia
                    component="img"
                    sx={{ width: 50, height: 50, borderRadius: theme.shape.borderRadius, mr: 1, objectFit: 'cover' }}
                    image={item.imageUrl || placeholderImageUrl}
                    alt={item.name}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = placeholderImageUrl;
                    }}
                  />
                  <ListItemText
                    primary={<Typography variant="body1" sx={{ fontWeight: 'bold' }}>{item.name}</Typography>}
                    secondary={`Quantity: ${item.quantity}`}
                  />
                  <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                    ${(item.price * item.quantity).toFixed(2)}
                  </Typography>
                </ListItem>
              ))}
            </List>
            <Divider sx={{ my: 2 }} />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body1">Subtotal:</Typography>
              <Typography variant="body1" sx={{ fontWeight: 'bold' }}>${cartTotal.toFixed(2)}</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h5">Total to Pay:</Typography>
              <Typography variant="h5" color="primary" sx={{ fontWeight: 'bold' }}>
                ${cartTotal.toFixed(2)}
              </Typography>
            </Box>

            <Button
              variant="contained"
              color="primary"
              fullWidth
              onClick={handlePayment}
              disabled={isProcessingPayment || cartItems.length === 0}
              startIcon={isProcessingPayment ? <CircularProgress size={20} color="inherit" /> : <CheckCircleOutlineIcon />}
              sx={{ borderRadius: theme.shape.borderRadius, py: 1.5 }}
            >
              {isProcessingPayment ? 'Processing Payment...' : 'Pay Now'}
            </Button>
            <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block', textAlign: 'center' }}>
              Only online payment via Razorpay is available.
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Payment Error/Success Dialog */}
      <AlertDialog
        open={dialogOpen}
        title={paymentError ? "Payment Error" : "Payment Successful!"}
        message={dialogMessage}
        confirmText="OK"
        onConfirm={handleDialogClose}
        onCancel={handleDialogClose}
        showCancelButton={false}
      />
    </Container>
  );
};

export default CheckoutPage;
