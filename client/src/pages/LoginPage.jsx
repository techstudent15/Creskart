import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Container,
  Paper,
  TextField,
  Button,
  CircularProgress,
  useTheme,
  IconButton,
  InputAdornment,
} from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { Link as RouterLink, useNavigate, useLocation } from 'react-router-dom';

import useForm from '../hooks/useForm';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import AlertDialog from '../components/Common/AlertDialog';

const LoginPage = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const {
    login,
    isAuthenticated,
    isLoading: authLoading,
    error: authError,
    clearError: clearAuthError,
    user,
  } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMessage, setDialogMessage] = useState('');
  const [loginSuccess, setLoginSuccess] = useState(false);

  const initialValues = {
    email: '',
    password: '',
  };

  const validate = (values) => {
    const errors = {};
    if (!values.email) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(values.email)) {
      errors.email = 'Invalid email format';
    }
    if (!values.password) {
      errors.password = 'Password is required';
    }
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

  const onSubmit = async (validatedValues) => {
    setErrors({});
    clearAuthError();

    try {
      const success = await login(validatedValues.email, validatedValues.password);
      if (success) {
        setLoginSuccess(true);
        setDialogMessage('Login successful! Redirecting...');
        setDialogOpen(true);

        // Delay navigation slightly to allow dialog to show
        setTimeout(() => {
          const role = user?.role;
          const redirectPath =
            location.state?.from ||
            (role === 'seller' ? '/seller/dashboard' : '/products');
          navigate(redirectPath, { replace: true });
        }, 100); // tiny delay to allow UI update
      }
    } catch (err) {
      console.error('Login error:', err);
      setDialogMessage(
        err.response?.data?.message || 'An unexpected error occurred during login.'
      );
      setDialogOpen(true);
    }
  };

  useEffect(() => {
    if (authError) {
      setDialogMessage(authError);
      setDialogOpen(true);
    }
  }, [authError]);

  const handleDialogClose = () => {
    setDialogOpen(false);
    clearAuthError();
  };

  const handleClickShowPassword = () => setShowPassword((show) => !show);
  const handleMouseDownPassword = (event) => {
    event.preventDefault();
  };

  // ✅ Hooks done - now it's safe to return conditionally
  if (authLoading) {
    return <LoadingSpinner fullScreen message="Checking authentication..." />;
  }

  return (
    <Container maxWidth="xs" sx={{ mt: 8, mb: 4 }}>
      <Paper
        elevation={3}
        sx={{
          p: 4,
          borderRadius: theme.shape.borderRadius,
          textAlign: 'center',
        }}
      >
        <LockOutlinedIcon
          sx={{
            fontSize: 60,
            color: theme.palette.secondary.main,
            mb: 2,
          }}
        />
        <Typography variant="h5" fontWeight="bold" gutterBottom>
          Login to CRESKART
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Access your account to buy or sell products.
        </Typography>

        <form onSubmit={(e) => handleSubmit(e, onSubmit)}>
          <TextField
            fullWidth
            label="Email"
            name="email"
            value={values.email}
            onChange={handleChange}
            error={!!errors.email}
            helperText={errors.email}
            margin="normal"
            variant="outlined"
          />
          <TextField
            fullWidth
            label="Password"
            name="password"
            value={values.password}
            onChange={handleChange}
            error={!!errors.password}
            helperText={errors.password}
            type={showPassword ? 'text' : 'password'}
            margin="normal"
            variant="outlined"
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={handleClickShowPassword}
                    onMouseDown={handleMouseDownPassword}
                    edge="end"
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <Button
            type="submit"
            variant="contained"
            color="primary"
            fullWidth
            size="large"
            disabled={isSubmitting}
            sx={{ mt: 3, mb: 2 }}
          >
            {isSubmitting ? <CircularProgress size={24} color="inherit" /> : 'Login'}
          </Button>
        </form>

        <Typography variant="body2">
          <Button
            component={RouterLink}
            to="/forgot-password"
            sx={{ textTransform: 'none', color: theme.palette.secondary.main }}
          >
            Forgot password?
          </Button>
        </Typography>
        <Typography variant="body2" sx={{ mt: 1 }}>
          Don't have an account?{' '}
          <Button
            component={RouterLink}
            to="/register"
            sx={{ textTransform: 'none', color: theme.palette.secondary.main }}
          >
            Register here
          </Button>
        </Typography>
      </Paper>

      <AlertDialog
        open={dialogOpen}
        title={loginSuccess ? 'Login Successful' : 'Login Error'}
        message={dialogMessage}
        confirmText="OK"
        onConfirm={handleDialogClose}
        onCancel={handleDialogClose}
        showCancelButton={false}
      />
    </Container>
  );
};

export default LoginPage;