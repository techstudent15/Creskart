// client/src/pages/Auth/ForgotPasswordPage.jsx

import React, { useState } from 'react';
import {
  Box,
  Typography,
  Container,
  Paper,
  TextField,
  Button,
  CircularProgress,
  Alert,
  AlertTitle,
  useTheme,
} from '@mui/material';
import EmailIcon from '@mui/icons-material/Email';
import { Link as RouterLink } from 'react-router-dom';

import useForm from '../hooks/useForm'; // Custom hook for form management
import authService from '../services/authService'; // Authentication service for API calls
import LoadingSpinner from '../components/Common/LoadingSpinner'; // Re-using common spinner
import AlertDialog from '../components/Common/AlertDialog'; // Re-using common alert dialog

/**
 * ForgotPasswordPage component allows users to request a password reset.
 * Users enter their email, and a reset link/OTP is sent to them.
 * Uses Material-UI for styling and layout, and useForm for form handling.
 */
const ForgotPasswordPage = () => {
  const theme = useTheme();

  const [requestSuccess, setRequestSuccess] = useState(false); // State for successful request
  const [submitError, setSubmitError] = useState(null); // State for submission errors
  const [dialogOpen, setDialogOpen] = useState(false); // State for AlertDialog visibility
  const [dialogMessage, setDialogMessage] = useState(''); // Message for AlertDialog

  // Initial values for the forgot password form
  const initialValues = {
    email: '',
  };

  // Validation function for the form
  const validate = (values) => {
    const errors = {};
    if (!values.email) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(values.email)) {
      errors.email = 'Email address is invalid';
    }
    return errors;
  };

  // Use the custom useForm hook
  const {
    values,
    errors,
    handleChange,
    handleSubmit,
    isSubmitting,
  } = useForm(initialValues, validate);

  /**
   * Handles the submission of the forgot password form.
   * This function is called by useForm's handleSubmit if validation passes.
   * @param {Object} validatedValues - The form values after validation.
   */
  const onSubmit = async (validatedValues) => {
    setSubmitError(null); // Clear previous errors
    try {
      // Call your auth service to request password reset
      await authService.requestPasswordReset(validatedValues.email);
      setRequestSuccess(true);
      setDialogMessage('If an account with that email exists, a password reset link has been sent to your email address.');
      setDialogOpen(true);
    } catch (err) {
      console.error('Forgot password request error:', err);
      setSubmitError(err.response?.data?.message || 'Failed to send reset link. Please try again.');
      setDialogMessage(err.response?.data?.message || 'Failed to send reset link. Please try again.');
      setDialogOpen(true);
    }
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setSubmitError(null); // Clear error when dialog is closed
    // If successful, you might want to redirect the user
    if (requestSuccess) {
      // navigate('/login'); // Example: redirect to login after success
    }
  };

  return (
    <Container maxWidth="xs" sx={{ mt: 8, mb: 4 }}>
      <Paper elevation={3} sx={{ p: 4, borderRadius: theme.shape.borderRadius, textAlign: 'center' }}>
        <EmailIcon sx={{ fontSize: 60, color: theme.palette.primary.main, mb: 2 }} />
        <Typography variant="h5" component="h1" gutterBottom sx={{ fontWeight: 'bold', color: theme.palette.primary.dark }}>
          Forgot Password?
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Enter your email address below and we'll send you a link to reset your password.
        </Typography>

        <form onSubmit={(e) => handleSubmit(e, onSubmit)}>
          <TextField
            fullWidth
            label="Email Address"
            name="email"
            type="email"
            value={values.email}
            onChange={handleChange}
            error={!!errors.email}
            helperText={errors.email}
            variant="outlined"
            size="medium"
            margin="normal"
            sx={{ borderRadius: theme.shape.borderRadius }}
          />

          <Button
            type="submit"
            variant="contained"
            color="primary"
            fullWidth
            size="large"
            disabled={isSubmitting}
            sx={{ mt: 3, mb: 2, borderRadius: theme.shape.borderRadius, py: 1.5 }}
          >
            {isSubmitting ? <CircularProgress size={24} color="inherit" /> : 'Send Reset Link'}
          </Button>
        </form>

        <Typography variant="body2">
          Remember your password?{' '}
          <Button component={RouterLink} to="/login" sx={{ textTransform: 'none', color: theme.palette.secondary.main }}>
            Login here
          </Button>
        </Typography>
      </Paper>

      {/* Submission Feedback Dialog */}
      <AlertDialog
        open={dialogOpen}
        title={requestSuccess ? "Password Reset Request Sent" : "Error"}
        message={dialogMessage}
        confirmText="OK"
        onConfirm={handleDialogClose}
        onCancel={handleDialogClose}
        showCancelButton={false}
      />
    </Container>
  );
};

export default ForgotPasswordPage;
