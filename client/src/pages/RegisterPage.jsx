// client/src/pages/User/RegisterPage.jsx

import React, { useState, useEffect } from 'react';
import {
  Typography,
  Container,
  Paper,
  TextField,
  Button,
  CircularProgress,
  useTheme,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
} from '@mui/material';
import PersonAddAltOutlinedIcon from '@mui/icons-material/PersonAddAltOutlined';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import CloseIcon from '@mui/icons-material/Close';
import { Link as RouterLink, useNavigate, useLocation } from 'react-router-dom';

import useForm from '../hooks/useForm';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import AlertDialog from '../components/Common/AlertDialog';
import authService from '../services/authService';
import otpService from '../services/otpService';

const RegisterPage = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, isLoading: authLoading, error: authError, clearError: clearAuthError, login } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [registerSuccess, setRegisterSuccess] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMessage, setDialogMessage] = useState('');

  const [otpDialogOpen, setOtpDialogOpen] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [registrationEmail, setRegistrationEmail] = useState('');
  const [timeLeft, setTimeLeft] = useState(300); // Timer state, set to 300 seconds (5 minutes)
  const [timerExpired, setTimerExpired] = useState(false);
  const [registrationData, setRegistrationData] = useState(null); // Holds initial registration form data

  const initialValues = {
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'customer',
  };

  const validate = (values) => {
    const errors = {};
    if (!values.name) errors.name = 'Name is required';
    if (!values.email) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(values.email)) {
      errors.email = 'Email address is invalid';
    }
    if (!values.password) {
      errors.password = 'Password is required';
    } else if (values.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }
    if (!values.confirmPassword) {
      errors.confirmPassword = 'Confirm Password is required';
    } else if (values.confirmPassword !== values.password) {
      errors.confirmPassword = 'Passwords do not match';
    }
    if (!values.role) errors.role = 'Role is required';
    return errors;
  };

  const {
    values,
    errors,
    handleChange,
    handleSubmit,
    isSubmitting,
    setErrors,
  } = useForm(initialValues, validate);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate('/products', { replace: true });
    }
  }, [isAuthenticated, authLoading, navigate]);

  useEffect(() => {
    if (authError) {
      setDialogMessage(authError);
      setDialogOpen(true);
    }
  }, [authError]);
  
  // Timer effect for OTP verification
  useEffect(() => {
    let timerId;
    if (otpDialogOpen && timeLeft > 0) {
      timerId = setInterval(() => {
        setTimeLeft(prevTime => prevTime - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setTimerExpired(true);
      if (timerId) clearInterval(timerId);
    }
    return () => {
      if (timerId) clearInterval(timerId);
    };
  }, [otpDialogOpen, timeLeft]);

  // Function to handle initial registration submission and send OTP
  const handleRegisterAndSendOtp = async (validatedValues) => {
    setErrors({});
    clearAuthError();
    setIsSendingOtp(true);

    try {
      // Step 1: Call authService.register to create the user (as unverified) and send OTP
      // The backend (authController.js) will handle creating the user and then calling otpController.sendRegistrationOtp
      const { confirmPassword, ...dataToRegister } = validatedValues;
      setRegistrationData(dataToRegister); // Store data for potential later use if needed, but not for re-registering
      setRegistrationEmail(validatedValues.email); // Store email for OTP verification

      // Call the register endpoint which will create the user and send OTP from the backend
      // We expect a success message from this call
      const registerResponse = await authService.register(dataToRegister);

      // If the register call itself was successful (user created, OTP sent)
      if (registerResponse && registerResponse.message) {
        setOtpDialogOpen(true); // Open OTP dialog
        setTimeLeft(300); // Reset timer
        setTimerExpired(false);
        setDialogMessage(registerResponse.message); // Show message from backend (e.g., "OTP sent...")
        setDialogOpen(true);
      } else {
        // Fallback if backend doesn't provide a clear message but no error was thrown
        throw new Error('Registration initiated, but no confirmation message received.');
      }

    } catch (err) {
      console.error('Registration or Send OTP error:', err);
      // Display error from backend if available, otherwise a generic message
      setDialogMessage(err.response?.data?.message || 'Failed to register or send OTP. Please try again.');
      setDialogOpen(true);
    } finally {
      setIsSendingOtp(false);
    }
  };

  // Function to handle OTP verification
  const handleVerifyOtp = async () => {
    setIsVerifyingOtp(true);
    setErrors({});
    
    if (timerExpired) {
      setDialogMessage('OTP expired. Please request a new one.');
      setDialogOpen(true);
      setIsVerifyingOtp(false);
      return;
    }

    try {
      // Call otpService.verifyRegistrationOtp to verify the OTP
      const verificationResponse = await otpService.verifyRegistrationOtp(registrationEmail, otpInput);

      if (verificationResponse.success) {
        // If OTP is successfully verified by backend, the user's isEmailVerified status is updated there.
        // IMPORTANT: We do NOT call authService.register again here, as the user is already created and verified.
        // REMOVED: await authService.register(registrationData); // This line was removed
        
        setRegisterSuccess(true); // Set success state for AlertDialog
        setDialogMessage('Email verified successfully! You can now log in.'); // Success message
        setDialogOpen(true); // Open success dialog
        setOtpDialogOpen(false); // Close OTP dialog
      } else {
        // If verificationResponse.success is false
        throw new Error(verificationResponse.message || 'OTP verification failed.');
      }
    } catch (err) {
      console.error('OTP verification error:', err);
      // Display error from backend if available, otherwise a generic message
      setDialogMessage(err.response?.data?.message || err.message || 'OTP verification failed. Please try again.');
      setDialogOpen(true);
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    clearAuthError();
    if (registerSuccess) {
      navigate('/login', { replace: true }); // Redirect to login page on successful registration/verification
    }
  };
  
  const handleCloseOtpDialog = () => {
    setOtpDialogOpen(false);
    setOtpInput('');
    setTimeLeft(300); // Reset timer to 300 seconds
    setTimerExpired(false);
  };

  const handleClickShowPassword = () => setShowPassword((show) => !show);
  const handleMouseDownPassword = (event) => event.preventDefault();

  if (authLoading) {
    return <LoadingSpinner fullScreen message="Checking authentication status..." />;
  }

  return (
    <Container maxWidth="xs" sx={{ mt: 8, mb: 4 }}>
      <Paper elevation={3} sx={{ p: 4, borderRadius: theme.shape.borderRadius, textAlign: 'center' }}>
        <PersonAddAltOutlinedIcon sx={{ fontSize: 60, color: theme.palette.secondary.main, mb: 2 }} />
        <Typography variant="h5" component="h1" gutterBottom sx={{ fontWeight: 'bold', color: theme.palette.text.primary }}>
          Register for CRESKART
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Create your account to start buying and selling.
        </Typography>

        <form onSubmit={(e) => handleSubmit(e, handleRegisterAndSendOtp)}>
          <TextField fullWidth label="Full Name" name="name" value={values.name} onChange={handleChange} error={!!errors.name} helperText={errors.name} variant="outlined" size="medium" margin="normal" sx={{ borderRadius: theme.shape.borderRadius }} />
          <TextField fullWidth label="Email Address" name="email" type="email" value={values.email} onChange={handleChange} error={!!errors.email} helperText={errors.email} variant="outlined" size="medium" margin="normal" sx={{ borderRadius: theme.shape.borderRadius }} />
          <TextField fullWidth label="Password" name="password" type={showPassword ? 'text' : 'password'} value={values.password} onChange={handleChange} error={!!errors.password} helperText={errors.password} variant="outlined" size="medium" margin="normal" sx={{ borderRadius: theme.shape.borderRadius }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton aria-label="toggle password visibility" onClick={handleClickShowPassword} onMouseDown={handleMouseDownPassword} edge="end" sx={{ color: theme.palette.text.secondary }}>
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          <TextField fullWidth label="Confirm Password" name="confirmPassword" type={showPassword ? 'text' : 'password'} value={values.confirmPassword} onChange={handleChange} error={!!errors.confirmPassword} helperText={errors.confirmPassword} variant="outlined" size="medium" margin="normal" sx={{ borderRadius: theme.shape.borderRadius }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton aria-label="toggle password visibility" onClick={handleClickShowPassword} onMouseDown={handleMouseDownPassword} edge="end" sx={{ color: theme.palette.text.secondary }}>
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          <FormControl fullWidth margin="normal" variant="outlined" size="medium">
            <InputLabel id="role-select-label">Register As</InputLabel>
            <Select labelId="role-select-label" id="role-select" name="role" value={values.role} label="Register As" onChange={handleChange} error={!!errors.role} sx={{ borderRadius: theme.shape.borderRadius }}>
              <MenuItem value="customer">Customer</MenuItem>
              <MenuItem value="seller">Seller</MenuItem>
            </Select>
            {errors.role && (<Typography variant="caption" color="error" sx={{ ml: 2, mt: 0.5 }}>{errors.role}</Typography>)}
          </FormControl>

          <Button type="submit" variant="contained" color="primary" fullWidth size="large"
            startIcon={isSendingOtp ? <CircularProgress size={24} color="inherit" /> : <PersonAddAltOutlinedIcon />}
            disabled={isSubmitting || isSendingOtp}
            sx={{ mt: 3, mb: 2, borderRadius: theme.shape.borderRadius, py: 1.5 }}
          >
            {isSendingOtp ? 'Sending OTP...' : 'Register'}
          </Button>
        </form>

        <Typography variant="body2" sx={{ color: theme.palette.text.secondary }}>
          Already have an account?{' '}
          <Button component={RouterLink} to="/login" sx={{ textTransform: 'none', color: theme.palette.secondary.main }}>
            Login here
          </Button>
        </Typography>
      </Paper>

      <AlertDialog
        open={dialogOpen && !otpDialogOpen}
        title={registerSuccess ? "Registration Successful" : "Registration Error"}
        message={dialogMessage}
        confirmText="OK"
        onConfirm={handleDialogClose}
        onCancel={handleDialogClose}
        showCancelButton={false}
      />

      {/* OTP Verification Dialog */}
      <Dialog open={otpDialogOpen} onClose={handleCloseOtpDialog} maxWidth="xs" fullWidth
        sx={{
          '& .MuiDialog-paper': {
            borderRadius: theme.shape.borderRadius,
            backgroundColor: theme.palette.background.paper,
            color: theme.palette.text.primary,
          },
        }}
      >
        <DialogTitle sx={{ m: 0, p: 2, color: theme.palette.text.primary }}>
          Verify Your Email
          <IconButton aria-label="close" onClick={handleCloseOtpDialog}
            sx={{ position: 'absolute', right: 8, top: 8, color: theme.palette.text.secondary }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers sx={{ borderColor: theme.palette.divider }}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            An OTP has been sent to your email address: <Box component="span" sx={{ fontWeight: 'bold', color: theme.palette.secondary.main }}>{registrationEmail}</Box>.
            Please enter the OTP below to verify your account.
          </Typography>
          
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', mb: 2 }}>
            <TextField fullWidth label="Enter OTP" variant="outlined" size="medium"
              value={otpInput}
              onChange={(e) => setOtpInput(e.target.value)}
              inputProps={{ maxLength: 6 }}
              sx={{ borderRadius: theme.shape.borderRadius }}
            />
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
            Time remaining: <Box component="span" sx={{ fontWeight: 'bold', color: timerExpired ? 'red' : 'primary' }}>
              {`${Math.floor(timeLeft / 60).toString().padStart(2, '0')}:${(timeLeft % 60).toString().padStart(2, '0')}`}
            </Box>
          </Typography>
        </DialogContent>
        <DialogActions sx={{ backgroundColor: theme.palette.background.paper }}>
          <Button onClick={handleVerifyOtp} variant="contained" color="secondary"
            disabled={otpInput.length !== 6 || isVerifyingOtp || timerExpired}
            startIcon={isVerifyingOtp ? <CircularProgress size={20} color="inherit" /> : <VerifiedUserIcon />}
            sx={{ borderRadius: theme.shape.borderRadius }}
          >
            {isVerifyingOtp ? 'Verifying...' : 'Verify OTP'}
          </Button>
          <Button onClick={handleRegisterAndSendOtp} variant="outlined" color="primary"
            disabled={isSendingOtp || !timerExpired}
            sx={{ borderRadius: theme.shape.borderRadius }}
          >
            Resend OTP
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default RegisterPage;
