// client/src/routes/AppRoutes.jsx

import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline, Box } from '@mui/material';

// Import Context Providers
import { AuthProvider } from '../contexts/AuthContext';
import { CartProvider } from '../contexts/CartContext';
import { ProductProvider } from '../contexts/ProductContext';

// Import Layout Components
import Header from '../components/Common/Header';
import Footer from '../components/Common/Footer';

// Import Page Components - CORRECTED PATHS
import HomePage from '../pages/Home/HomePage';
import LoginPage from '../pages/LoginPage'; // Corrected path
import RegisterPage from '../pages/RegisterPage'; // Corrected path
import ForgotPasswordPage from '../pages/ForgotPasswordPage'; // Corrected path
import ProductListingPage from '../pages/Products/ProductListingPage';
import ProductDetailPage from '../pages/Products/ProductDetailPage';
import CartPage from '../pages/Cart/CartPage';
import CheckoutPage from '../pages/Checkout/CheckoutPage';
import SellerAgreementsPage from '../pages/Seller/SellerAgreementsPage';
import ProductRegistrationPage from '../pages/Seller/ProductRegistrationPage';
import SellerDashboardPage from '../pages/Seller/SellerDashboardPage';
import SellerProductsPage from '../pages/Seller/SellerProductsPage';
import AdminDashboardPage from '../pages/Admin/AdminDashboardPage';
import UserDashboardPage from '../pages/User/UserDashboardPage';
import OrderHistoryPage from '../pages/User/OrderHistoryPage';
import ProfilePage from '../pages/User/ProfilePage';
import NotFoundPage from '../pages/NotFoundPage'; // Correct path for NotFoundPage
import AboutPage from '../pages/About/AboutPage'; // Correct path for AboutPage

// Import ProtectedRoute for role-based access control
import ProtectedRoute from './ProtectedRoute';

// Define your custom Material-UI theme (Black and Yellow)
const theme = createTheme({
  palette: {
    mode: 'dark', // Set theme mode to dark for better default contrast
    primary: {
      main: '#000000', // Pure Black
      light: '#333333', // Lighter Black
      dark: '#000000', // Pure Black
      contrastText: '#FFFFFF', // White text on black primary
    },
    secondary: {
      main: '#FFD700', // Gold / Vibrant Yellow
      light: '#FFE066', // Lighter Yellow
      dark: '#CCAA00', // Darker Yellow
      contrastText: '#000000', // Black text on yellow for readability
    },
    success: {
      main: '#4caf50', // Green (standard success)
      light: '#81c784',
      dark: '#388e3c',
    },
    error: {
      main: '#f44336', // Red (standard error)
      light: '#e57373',
      dark: '#d32f2f',
    },
    warning: {
      main: '#ffc107', // Orange (standard warning)
      light: '#ffeb3b',
      dark: '#ffa000',
    },
    info: {
      main: '#03a9f4', // Blue (standard info)
      light: '#4fc3f7',
      dark: '#0288d1',
    },
    background: {
      default: '#000000', // Pure black for general app background
      paper: '#000000',   // Pure black for cards/papers
    },
    text: {
      primary: '#FFFFFF', // Corrected: White text for general content on black background
      secondary: '#B0B0B0', // Corrected: Light grey text for secondary content on black background
    },
  },
  typography: {
    fontFamily: 'Inter, sans-serif',
    h1: { fontSize: '2.5rem', fontWeight: 700, color: '#FFFFFF' },
    h2: { fontSize: '2rem', fontWeight: 700, color: '#FFFFFF' },
    h3: { fontSize: '1.75rem', fontWeight: 700, color: '#FFFFFF' },
    h4: { fontSize: '1.5rem', fontWeight: 600, color: '#FFFFFF' },
    h5: { fontSize: '1.25rem', fontWeight: 600, color: '#FFFFFF' },
    h6: { fontSize: '1rem', fontWeight: 600, color: '#FFFFFF' },
    body1: { fontSize: '1rem', color: '#FFFFFF' },
    body2: { fontSize: '0.875rem', color: '#B0B0B0' },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  shape: {
    borderRadius: 8, // Global border-radius for components
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8, // Ensure buttons also have rounded corners
        },
      },
      variants: [
        {
          props: { variant: 'contained', color: 'primary' },
          style: {
            backgroundColor: '#FFD700', // Yellow for primary contained buttons
            color: '#000000', // Black text on yellow buttons
            '&:hover': {
              backgroundColor: '#CCAA00', // Darker yellow on hover
            },
          },
        },
        {
          props: { variant: 'outlined', color: 'primary' },
          style: {
            borderColor: '#FFD700', // Yellow border for primary outlined buttons
            color: '#FFD700', // Yellow text for primary outlined buttons
            '&:hover': {
              backgroundColor: 'rgba(255, 215, 0, 0.08)', // Light yellow hover effect
              borderColor: '#CCAA00',
            },
          },
        },
        // Ensure secondary buttons also look good with the theme
        {
          props: { variant: 'contained', color: 'secondary' },
          style: {
            backgroundColor: '#FFD700', // Secondary contained buttons also yellow
            color: '#000000',
            '&:hover': {
              backgroundColor: '#CCAA00',
            },
          },
        },
        {
          props: { variant: 'outlined', color: 'secondary' },
          style: {
            borderColor: '#FFD700',
            color: '#FFD700',
            '&:hover': {
              backgroundColor: 'rgba(255, 215, 0, 0.08)',
              borderColor: '#CCAA00',
            },
          },
        },
      ],
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 8, // Ensure Paper components have rounded corners
          backgroundColor: '#000000', // Explicitly set Paper background to pure black
          color: '#FFFFFF', // Ensure text on Paper is white
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        variant: 'outlined', // Default all text fields to outlined
      },
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 8, // Apply rounded corners to text field input
            '& fieldset': {
              borderColor: '#B0B0B0', // Light grey border for text fields
            },
            '&:hover fieldset': {
              borderColor: '#FFD700', // Yellow border on hover
            },
            '&.Mui-focused fieldset': {
              borderColor: '#FFD700', // Yellow border when focused
            },
          },
          '& .MuiInputLabel-root': {
            color: '#B0B0B0', // Light grey label text
          },
          '& .MuiInputLabel-root.Mui-focused': {
            color: '#FFD700', // Yellow label text when focused
          },
          '& .MuiInputBase-input': {
            color: '#FFFFFF', // White input text
          },
        },
      },
    },
    MuiSelect: {
      defaultProps: {
        variant: 'outlined', // Default all selects to outlined
      },
      styleOverrides: {
        root: {
          borderRadius: 8, // Apply rounded corners to select input
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: '#B0B0B0', // Light grey border for select
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: '#FFD700', // Yellow border on hover
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: '#FFD700', // Yellow border when focused
          },
          '& .MuiSelect-icon': {
            color: '#FFD700', // Yellow dropdown icon
          },
          color: '#FFFFFF', // White selected text
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          color: '#B0B0B0', // Default label color
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          color: '#FFFFFF', // White text for menu items
          backgroundColor: '#212121', // Dark background for menu items
          '&:hover': {
            backgroundColor: '#333333', // Slightly lighter on hover
          },
          '&.Mui-selected': {
            backgroundColor: '#FFD700', // Yellow background for selected item
            color: '#000000', // Black text for selected item
            '&:hover': {
              backgroundColor: '#CCAA00', // Darker yellow on hover for selected
            },
          },
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        filledSuccess: {
          backgroundColor: '#4caf50', // Standard green for success alert
          color: '#FFFFFF',
        },
        filledError: {
          backgroundColor: '#f44336', // Standard red for error alert
          color: '#FFFFFF',
        },
        filledWarning: {
          backgroundColor: '#ffc107', // Standard orange for warning alert
          color: '#000000', // Black text for warning
        },
        filledInfo: {
          backgroundColor: '#03a9f4', // Standard blue for info alert
          color: '#FFFFFF',
        },
        standardSuccess: {
          backgroundColor: 'rgba(76, 175, 80, 0.1)',
          color: '#4caf50',
          '& .MuiAlert-icon': { color: '#4caf50' },
        },
        standardError: {
          backgroundColor: 'rgba(244, 67, 54, 0.1)',
          color: '#f44336',
          '& .MuiAlert-icon': { color: '#f44336' },
        },
        standardWarning: {
          backgroundColor: 'rgba(255, 193, 7, 0.1)',
          color: '#ffc107',
          '& .MuiAlert-icon': { color: '#ffc107' },
        },
        standardInfo: {
          backgroundColor: 'rgba(3, 169, 244, 0.1)',
          color: '#03a9f4',
          '& .MuiAlert-icon': { color: '#03a9f4' },
        },
      },
    },
  },
});

/**
 * AppRoutes component sets up the routing for the CRESKART application.
 * It wraps the entire application with necessary context providers and a Material-UI theme.
 * It defines public, authenticated, and role-protected routes.
 */
const AppRoutes = () => {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline /> {/* Provides a consistent baseline for styling */}
      <BrowserRouter>
        <AuthProvider>
          <CartProvider>
            <ProductProvider>
              <Header /> {/* Header will be visible on all pages */}
              {/* Main content area, explicitly setting background to primary.main (black) */}
              <Box sx={{
                minHeight: 'calc(100vh - 128px)', // Adjust minHeight based on Header/Footer height
                backgroundColor: theme.palette.primary.main, // Ensure the Box background is pure black
                color: theme.palette.text.primary, // Ensure text color is white on black background
              }}>
                <Routes>
                  {/* Public Routes */}
                  <Route path="/" element={<HomePage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                  <Route path="/products" element={<ProductListingPage />} />
                  <Route path="/products/:id" element={<ProductDetailPage />} />
                  <Route path="/cart" element={<CartPage />} />
                  <Route path="/about" element={<AboutPage />} />

                  {/* Authenticated Routes (accessible to any logged-in user) */}
                  <Route element={<ProtectedRoute />}>
                    <Route path="/checkout" element={<CheckoutPage />} />
                    <Route path="/user/dashboard" element={<UserDashboardPage />} />
                    <Route path="/user/order-history" element={<OrderHistoryPage />} />
                    <Route path="/user/profile" element={<ProfilePage />} />
                  </Route>

                  {/* Seller Protected Routes */}
                  <Route element={<ProtectedRoute allowedRoles={['seller']} />}>
                    <Route path="/seller/agreements" element={<SellerAgreementsPage />} />
                    <Route path="/seller/register-product" element={<ProductRegistrationPage />} />
                    <Route path="/seller/dashboard" element={<SellerDashboardPage />} />
                    <Route path="/seller/products" element={<SellerProductsPage />} />
                  </Route>

                  {/* Admin Protected Routes */}
                  <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                    <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
                    {/* Add other admin routes here */}
                  </Route>

                  {/* Catch-all route for 404 Not Found */}
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </Box>
              <Footer /> {/* Footer will be visible on all pages */}
            </ProductProvider>
          </CartProvider>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
};

export default AppRoutes;