// client/src/pages/User/UserDashboardPage.jsx

import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Container,
  Paper,
  Button,
  CircularProgress,
  useTheme,
  Alert,
  AlertTitle,
} from '@mui/material';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag';
import HistoryIcon from '@mui/icons-material/History';
import { Link as RouterLink, useNavigate } from 'react-router-dom';

import { useAuth } from '../../contexts/AuthContext';
import userService from '../../services/userService'; // Assuming you'll create this service
import LoadingSpinner from '../../components/Common/LoadingSpinner';
import AlertDialog from '../../components/Common/AlertDialog';

/**
 * @typedef {Object} UserProfile
 * @property {string} _id
 * @property {string} name
 * @property {string} email
 * @property {string} role
 * @property {string} [phoneNumber]
 * @property {string} [addressLine1]
 * @property {string} [city]
 * @property {string} [state]
 * @property {string} [postalCode]
 */

/**
 * UserDashboardPage component displays the authenticated user's profile information.
 * It also provides navigation links to other user-specific pages like Order History.
 * Accessible to any authenticated user (customer, seller, admin).
 */
const UserDashboardPage = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading: authLoading, error: authError, clearError: clearAuthError } = useAuth();

  const [userProfile, setUserProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [profileError, setProfileError] = useState(null);

  /**
   * Fetches the user's detailed profile from the backend.
   */
  const fetchUserProfile = async () => {
    setLoadingProfile(true);
    setProfileError(null);
    try {
      if (isAuthenticated && user?._id) {
        const profile = await userService.getUserProfile(); // Call to backend to get full profile
        setUserProfile(profile);
      }
    } catch (err) {
      console.error('Failed to fetch user profile:', err);
      setProfileError(err.response?.data?.message || 'Failed to load user profile.');
    } finally {
      setLoadingProfile(false);
    }
  };

  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated) {
        navigate('/login', { state: { from: '/user/dashboard' } });
      } else {
        fetchUserProfile();
      }
    }
  }, [isAuthenticated, authLoading, navigate, user]); // Re-fetch if user or auth state changes

  const handleDialogClose = () => {
    setProfileError(null);
    clearAuthError(); // Clear any auth context errors as well
  };

  if (authLoading || loadingProfile) {
    return <LoadingSpinner fullScreen message="Loading user dashboard..." />;
  }

  if (profileError || authError) {
    return (
      <Container maxWidth="md" sx={{ mt: 5 }}>
        <Alert severity="error" sx={{ borderRadius: theme.shape.borderRadius }}>
          <AlertTitle>Error</AlertTitle>
          {profileError || authError}
          <Typography variant="body2" sx={{ mt: 1 }}>
            Please ensure you are logged in to access this page.
          </Typography>
          <Button
            variant="contained"
            color="primary"
            onClick={() => navigate('/login')}
            sx={{ mt: 2, borderRadius: theme.shape.borderRadius }}
          >
            Go to Login
          </Button>
        </Alert>
        <AlertDialog
          open={!!(profileError || authError)}
          title="Profile Load Error"
          message={profileError || authError}
          confirmText="OK"
          onConfirm={handleDialogClose}
          onCancel={handleDialogClose}
          showCancelButton={false}
        />
      </Container>
    );
  }

  if (!userProfile) {
    return (
      <Container maxWidth="md" sx={{ mt: 5, textAlign: 'center' }}>
        <Typography variant="h6" color="text.secondary">
          User profile data not available.
        </Typography>
        <Button
          variant="contained"
          color="primary"
          onClick={fetchUserProfile}
          sx={{ mt: 2, borderRadius: theme.shape.borderRadius }}
        >
          Retry Load Profile
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom sx={{ color: theme.palette.text.primary, fontWeight: 'bold' }}>
        My Account
      </Typography>

      <Paper elevation={3} sx={{ p: 4, borderRadius: theme.shape.borderRadius, textAlign: 'center' }}>
        <AccountCircleIcon sx={{ fontSize: 80, color: theme.palette.secondary.main, mb: 2 }} />
        <Typography variant="h5" component="h2" gutterBottom sx={{ fontWeight: 'bold', color: theme.palette.text.primary }}>
          {userProfile.name}
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 1 }}>
          Email: {userProfile.email}
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
          Role: <Box component="span" sx={{ fontWeight: 'bold', color: theme.palette.secondary.main }}>
            {userProfile.role.toUpperCase()}
          </Box>
        </Typography>

        {userProfile.phoneNumber && (
          <Typography variant="body2" color="text.secondary">
            Phone: {userProfile.phoneNumber}
          </Typography>
        )}
        {(userProfile.addressLine1 || userProfile.city) && (
          <Typography variant="body2" color="text.secondary">
            Address: {userProfile.addressLine1} {userProfile.addressLine2}, {userProfile.city}, {userProfile.state} - {userProfile.postalCode}
          </Typography>
        )}

        <Box sx={{ mt: 4, display: 'flex', justifyContent: 'center', gap: theme.spacing(2) }}>
          <Button
            variant="contained"
            color="primary"
            startIcon={<ShoppingBagIcon />}
            component={RouterLink}
            to="/products"
            sx={{ borderRadius: theme.shape.borderRadius, py: 1.5 }}
          >
            Continue Shopping
          </Button>
          <Button
            variant="outlined"
            color="secondary"
            startIcon={<HistoryIcon />}
            component={RouterLink}
            to="/user/order-history"
            sx={{ borderRadius: theme.shape.borderRadius, py: 1.5 }}
          >
            Order History
          </Button>
          {/* Add a button to edit profile if desired */}
          {/* <Button
            variant="outlined"
            color="primary"
            startIcon={<EditIcon />}
            component={RouterLink}
            to="/user/profile/edit"
            sx={{ borderRadius: theme.shape.borderRadius, py: 1.5 }}
          >
            Edit Profile
          </Button> */}
        </Box>
      </Paper>
    </Container>
  );
};

export default UserDashboardPage;
