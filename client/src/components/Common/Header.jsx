// client/src/components/Common/Header.jsx

import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Box,
  Drawer,
  List,
  ListItem,
  ListItemText,
  useTheme,
  useMediaQuery,
  Badge, // Import Badge for cart count
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import AccountCircle from '@mui/icons-material/AccountCircle';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext'; // Import useCart

import CreskartLogo from '../../assets/images/logo.jpg'; // Import your logo image

/**
 * Header component for the CRESKART website.
 * Displays the logo, navigation links, and user-related actions.
 * It's responsive, providing a drawer menu on smaller screens.
 * Uses Material-UI for styling and responsiveness.
 */
const Header = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();
  const { getTotalItems } = useCart(); // Get the total item count from CartContext

  const [drawerOpen, setDrawerOpen] = useState(false);

  const toggleDrawer = (open) => (event) => {
    if (event.type === 'keydown' && (event.key === 'Tab' || event.key === 'Shift')) {
      return;
    }
    setDrawerOpen(open);
  };

  /**
   * Handles the logout action.
   * Calls the logout function from AuthContext and redirects to the login page.
   */
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Navigation links for both desktop and mobile drawer
  const navLinks = [
    { text: 'Home', path: '/' },
    { text: 'Products', path: '/products' },
    { text: 'About Us', path: '/about' },
    { text: 'Contact', path: '/contact' },
  ];

  // Links specific to authenticated users or roles
  const authLinks = isAuthenticated ? (
    <>
      {user?.role === 'seller' && (
        <Button color="inherit" component={RouterLink} to="/seller/dashboard" sx={{ color: theme.palette.text.primary }}>
          Seller Dashboard
        </Button>
      )}
      {user?.role === 'customer' && (
        <Button color="inherit" component={RouterLink} to="/user/dashboard" sx={{ color: theme.palette.text.primary }}>
          My Account
        </Button>
      )}
      {user?.role === 'admin' && (
        <Button color="inherit" component={RouterLink} to="/admin/dashboard" sx={{ color: theme.palette.text.primary }}>
          Admin Dashboard
        </Button>
      )}
      <Button
        color="inherit"
        onClick={handleLogout}
        sx={{
          backgroundColor: theme.palette.secondary.main, // Yellow button
          color: theme.palette.secondary.contrastText, // Black text on yellow
          '&:hover': {
            backgroundColor: theme.palette.secondary.dark,
          },
          borderRadius: theme.shape.borderRadius,
          ml: 1, // Margin for spacing
        }}
      >
        Logout
      </Button>
    </>
  ) : (
    <>
      <Button color="inherit" component={RouterLink} to="/login" sx={{ color: theme.palette.text.primary }}>
        Login
      </Button>
      <Button color="inherit" component={RouterLink} to="/register" sx={{ color: theme.palette.text.primary }}>
        Register
      </Button>
    </>
  );

  // Drawer content for mobile view
  const drawer = (
    <Box
      sx={{
        width: 250,
        backgroundColor: theme.palette.primary.dark, // Dark background for drawer
        height: '100%', // Full height
        color: theme.palette.text.primary, // White text
      }}
      role="presentation"
      onClick={toggleDrawer(false)}
      onKeyDown={toggleDrawer(false)}
    >
      <List>
        {navLinks.map((link) => (
          <ListItem button key={link.text} component={RouterLink} to={link.path}>
            <ListItemText primary={link.text} sx={{ color: theme.palette.text.primary }} />
          </ListItem>
        ))}
        {/* Add auth links to drawer for mobile */}
        {!isAuthenticated && (
          <>
            <ListItem button component={RouterLink} to="/login">
              <ListItemText primary="Login" sx={{ color: theme.palette.text.primary }} />
            </ListItem>
            <ListItem button component={RouterLink} to="/register">
              <ListItemText primary="Register" sx={{ color: theme.palette.text.primary }} />
            </ListItem>
          </>
        )}
        {isAuthenticated && (
          <>
            {user?.role === 'seller' && (
              <ListItem button component={RouterLink} to="/seller/dashboard">
                <ListItemText primary="Seller Dashboard" sx={{ color: theme.palette.text.primary }} />
              </ListItem>
            )}
            {user?.role === 'customer' && (
              <ListItem button component={RouterLink} to="/user/dashboard">
                <ListItemText primary="My Account" sx={{ color: theme.palette.text.primary }} />
              </ListItem>
            )}
            {user?.role === 'admin' && (
              <ListItem button component={RouterLink} to="/admin/dashboard">
                <ListItemText primary="Admin Dashboard" sx={{ color: theme.palette.text.primary }} />
              </ListItem>
            )}
            <ListItem button onClick={handleLogout} sx={{
                backgroundColor: theme.palette.secondary.main, // Yellow button in drawer
                color: theme.palette.secondary.contrastText, // Black text on yellow
                my: 1, // Margin for spacing
                '&:hover': {
                  backgroundColor: theme.palette.secondary.dark,
                },
              }}>
              <ListItemText primary="Logout" />
            </ListItem>
          </>
        )}
      </List>
    </Box>
  );

  return (
    <AppBar
      position="static"
      sx={{
        backgroundColor: theme.palette.primary.main, // Primary color for the header background (black)
        boxShadow: theme.shadows[3], // Deeper shadow for elevation
        borderRadius: `0 0 ${theme.shape.borderRadius}px ${theme.shape.borderRadius}px`, // Rounded bottom corners
      }}
    >
      <Toolbar>
        {/* Logo and Site Title */}
        <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
          <RouterLink to="/" style={{ display: 'flex', alignItems: 'center', textDecoration: 'none' }}>
            <Box
              component="img"
              src={CreskartLogo} // Use the imported logo
              alt="CRESKART Logo"
              sx={{
                height: 32, // Adjust logo height as needed
                mr: 1, // Margin right for spacing between logo and text
                // REMOVED: filter property which might have been making the logo invisible
                // filter: 'brightness(0) invert(1)',
              }}
            />
            <Typography
              variant="h6"
              component="span" // Use span to keep it inline with image
              sx={{
                textDecoration: 'none',
                color: theme.palette.primary.contrastText, // White text
                fontWeight: 'bold',
                '&:hover': {
                  color: theme.palette.secondary.main, // Yellow on hover
                },
              }}
            >
              CRESKART
            </Typography>
          </RouterLink>
        </Box>

        {isMobile ? (
          <>
            {/* Mobile Menu Icon */}
            <IconButton
              edge="start"
              color="inherit"
              aria-label="menu"
              onClick={toggleDrawer(true)}
              sx={{ mr: 1, color: theme.palette.text.primary }} // White icon
            >
              <MenuIcon />
            </IconButton>
            {/* Shopping Cart Icon for mobile with Badge */}
            <IconButton color="inherit" component={RouterLink} to="/cart" sx={{ color: theme.palette.text.primary }}>
              <Badge badgeContent={getTotalItems()} color="error"> {/* Badge for mobile cart */}
                <ShoppingCartIcon />
              </Badge>
            </IconButton>
            <Drawer
              anchor="right"
              open={drawerOpen}
              onClose={toggleDrawer(false)}
            >
              {drawer}
            </Drawer>
          </>
        ) : (
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {/* Desktop Navigation Links */}
            {navLinks.map((link) => (
              <Button
                key={link.text}
                color="inherit"
                component={RouterLink}
                to={link.path}
                sx={{ mx: 1, color: theme.palette.text.primary }} // White text
              >
                {link.text}
              </Button>
            ))}

            {/* Shopping Cart Icon for desktop with Badge */}
            <IconButton color="inherit" component={RouterLink} to="/cart" sx={{ mx: 1, color: theme.palette.text.primary }}>
              <Badge badgeContent={getTotalItems()} color="error"> {/* Badge for desktop cart */}
                <ShoppingCartIcon />
              </Badge>
            </IconButton>

            {/* User Account/Auth Buttons */}
            {authLinks}
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
};

export default Header;
