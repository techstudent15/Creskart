// client/src/pages/Seller/SellerAgreementsPage.jsx

import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Container,
  Paper,
  Button,
  FormControlLabel,
  Checkbox,
  CircularProgress,
  useTheme,
  Alert,
  AlertTitle,
} from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import GavelIcon from '@mui/icons-material/Gavel'; // Icon for terms and conditions
import { useNavigate } from 'react-router-dom';

import { useAuth } from '../../contexts/AuthContext'; // To check user role
import sellerService from '../../services/sellerService'; // Assuming you'll create this service
import LoadingSpinner from '../../components/Common/LoadingSpinner';
import AlertDialog from '../../components/Common/AlertDialog';

/**
 * SellerAgreementsPage component displays the terms and conditions for sellers.
 * Sellers must agree to these terms before they can proceed to register products.
 * Only accessible by users with 'seller' role.
 */
const SellerAgreementsPage = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth(); // Get auth state

  const [agreed, setAgreed] = useState(false); // State for checkbox
  const [loading, setLoading] = useState(true); // Loading state for initial check/submission
  const [error, setError] = useState(null); // State for general errors (e.g., authorization)
  const [submitError, setSubmitError] = useState(null); // State for submission-specific errors
  const [dialogOpen, setDialogOpen] = useState(false); // State for AlertDialog visibility
  const [dialogMessage, setDialogMessage] = useState(''); // Message for AlertDialog

  useEffect(() => {
    // Check authentication and role on component mount
    const checkSellerStatus = async () => {
      if (!authLoading) {
        if (!isAuthenticated) {
          // If not authenticated, redirect to login
          navigate('/login', { state: { from: '/seller/agreements' } });
        } else if (user?.role !== 'seller') {
          // If authenticated but not a seller, show error and redirect
          setError('You are not authorized to access this page. Only sellers can view agreements.');
          // Optionally redirect after a short delay
          setTimeout(() => navigate('/'), 3000);
        } else {
          // If user is a seller, check if they have already agreed to terms
          try {
            const hasAgreed = await sellerService.checkSellerAgreement(user._id);
            if (hasAgreed) {
              setDialogMessage('You have already agreed to the terms. Redirecting to product registration.');
              setDialogOpen(true);
              // If already agreed, redirect to product registration or seller dashboard
              setTimeout(() => navigate('/seller/register-product'), 2000);
            }
          } catch (err) {
            console.error('Error checking seller agreement:', err);
            setError(err.response?.data?.message || 'Failed to check agreement status.');
          }
        }
        setLoading(false); // Finished initial loading check
      }
    };

    checkSellerStatus();
  }, [isAuthenticated, user, authLoading, navigate]);

  const handleAgreeChange = (event) => {
    setAgreed(event.target.checked);
  };

  const handleSubmit = async () => {
    if (!agreed) {
      setSubmitError('You must agree to the terms and conditions to proceed.');
      setDialogMessage('You must agree to the terms and conditions to proceed.');
      setDialogOpen(true);
      return;
    }

    setLoading(true); // Set loading state for submission
    setSubmitError(null); // Clear previous submission errors

    try {
      // Call backend service to record agreement
      await sellerService.agreeToTerms(user._id);
      setDialogMessage('Thank you for agreeing to the terms! You can now register your products.');
      setDialogOpen(true);
      // Redirect to product registration page after successful agreement
      setTimeout(() => navigate('/seller/register-product'), 2000);
    } catch (err) {
      console.error('Error submitting agreement:', err);
      setSubmitError(err.response?.data?.message || 'Failed to record your agreement. Please try again.');
      setDialogMessage(err.response?.data?.message || 'Failed to record your agreement. Please try again.');
      setDialogOpen(true);
    } finally {
      setLoading(false); // Reset loading state
    }
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setSubmitError(null); // Clear submission error when dialog is closed
    setError(null); // Clear general error when dialog is closed
  };

  // Show loading spinner while authentication or initial agreement status is being checked
  if (authLoading || loading) {
    return <LoadingSpinner fullScreen message="Loading agreements..." />;
  }

  // If there's an authorization error, display it
  if (error && (!isAuthenticated || user?.role !== 'seller')) {
    return (
      <Container maxWidth="md" sx={{ mt: 5 }}>
        <Alert severity="error" sx={{ borderRadius: theme.shape.borderRadius }}>
          <AlertTitle>Access Denied</AlertTitle>
          {error}
          <Typography variant="body2" sx={{ mt: 1 }}>
            Please ensure you are logged in as a seller to access this page.
          </Typography>
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom sx={{ color: theme.palette.primary.dark, fontWeight: 'bold' }}>
        Seller Terms and Conditions
      </Typography>

      <Paper elevation={3} sx={{ p: 4, borderRadius: theme.shape.borderRadius }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <GavelIcon color="primary" sx={{ mr: 1, fontSize: 30 }} />
          <Typography variant="h6" sx={{ color: theme.palette.primary.dark }}>
            Important Agreement for Sellers
          </Typography>
        </Box>
        <Typography variant="body1" color="text.secondary" paragraph>
          Please read the following terms and conditions carefully before proceeding to sell products on CRESKART.
          By agreeing, you acknowledge and accept the responsibilities and policies outlined below.
        </Typography>

        <Box sx={{ maxHeight: 300, overflowY: 'auto', border: `1px solid ${theme.palette.divider}`, p: 2, mb: 3, borderRadius: theme.shape.borderRadius }}>
          <Typography variant="body2" component="div">
            <ol>
              <li>
                <strong>Product Listing and Approval:</strong> All products submitted for sale must adhere to Crescent College's guidelines and will be subject to administrative review and approval before being listed on the platform. Prohibited items include, but are not limited to, illegal substances, weapons, and adult content.
              </li>
              <li>
                <strong>Commission:</strong> CRESKART will deduct a 10% commission from the final sale price of each product. The remaining 90% will be remitted to the seller upon successful delivery and confirmation by the buyer.
              </li>
              <li>
                <strong>Payment Processing:</strong> All payments will be processed exclusively through online payment gateways (e.g., Razorpay). Sellers are required to provide valid bank account details for payouts.
              </li>
              <li>
                <strong>Delivery Confirmation:</strong> For every successful delivery, an OTP (One-Time Password) will be generated and sent to the customer for confirmation. The seller's payment will only be released after this OTP confirmation.
              </li>
              <li>
                <strong>Product Accuracy:</strong> Sellers are responsible for ensuring that product descriptions, images, and pricing are accurate and truthful. Misleading information may lead to product removal and account suspension.
              </li>
              <li>
                <strong>Dispute Resolution:</strong> In case of disputes between buyers and sellers, CRESKART will mediate to find a fair resolution. Sellers agree to cooperate fully in any dispute resolution process.
              </li>
              <li>
                <strong>Account Suspension/Termination:</strong> CRESKART reserves the right to suspend or terminate seller accounts that violate these terms and conditions, engage in fraudulent activities, or consistently fail to meet service standards.
              </li>
              <li>
                <strong>Changes to Terms:</strong> CRESKART reserves the right to update these terms and conditions at any time. Sellers will be notified of significant changes and continued use of the platform implies acceptance of the revised terms.
              </li>
            </ol>
          </Typography>
        </Box>

        <FormControlLabel
          control={
            <Checkbox
              checked={agreed}
              onChange={handleAgreeChange}
              name="agreeToTerms"
              color="primary"
            />
          }
          label={
            <Typography variant="body1">
              I have read and agree to the CRESKART Seller Terms and Conditions.
            </Typography>
          }
          sx={{ mb: 3 }}
        />

        <Button
          variant="contained"
          color="primary"
          fullWidth
          size="large"
          startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <CheckCircleOutlineIcon />}
          disabled={!agreed || loading}
          onClick={handleSubmit}
          sx={{ borderRadius: theme.shape.borderRadius, py: 1.5 }}
        >
          {loading ? 'Processing...' : 'Agree and Continue'}
        </Button>
      </Paper>

      {/* Submission Feedback Dialog */}
      <AlertDialog
        open={dialogOpen}
        title={submitError || error ? "Action Required" : "Agreement Recorded"}
        message={dialogMessage}
        confirmText="OK"
        onConfirm={handleDialogClose}
        onCancel={handleDialogClose}
        showCancelButton={false}
      />
    </Container>
  );
};

export default SellerAgreementsPage;
