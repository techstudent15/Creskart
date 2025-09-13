// client/src/pages/Home/HomePage.jsx

import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Container,
  Button,
  Grid,
  useTheme,
  Paper,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
} from '@mui/material';
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag';
import CategoryIcon from '@mui/icons-material/Category';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';
import { Link as RouterLink } from 'react-router-dom';

import { useProducts } from '../../contexts/ProductContext';
import { useCart } from '../../contexts/CartContext';
import ProductCard from '../../components/ProductCard/ProductCard';
import LoadingSpinner from '../../components/Common/LoadingSpinner';
import AlertDialog from '../../components/Common/AlertDialog';
import { formatPrice } from '../../utils/helper';
import { API_BASE_URL } from '../../utils/constants';

// Simple Levenshtein distance function (keep if you want fuzzy search)
function levenshtein(a, b) {
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const matrix = Array(a.length + 1)
    .fill(null)
    .map(() => Array(b.length + 1).fill(null));
  for (let i = 0; i <= a.length; i++) matrix[i][0] = i;
  for (let j = 0; j <= b.length; j++) matrix[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1, // deletion
        matrix[i][j - 1] + 1, // insertion
        matrix[i - 1][j - 1] + cost // substitution
      );
    }
  }
  return matrix[a.length][b.length];
}

// Fuzzy match function (keep if you want fuzzy search)
function fuzzyMatch(str, term) {
  str = str.toLowerCase();
  term = term.toLowerCase();
  if (str.includes(term)) return true;
  return levenshtein(str, term) < 3; // Adjust threshold as needed
}

const HomePage = () => {
  const theme = useTheme();
  const { products, isLoading, error, clearError } = useProducts();
  const { addToCart } = useCart();

  const [localAlert, setLocalAlert] = useState({ open: false, message: '', severity: 'success' });

  // Search dialog state
  const [searchDialogOpen, setSearchDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [highlightedProductId, setHighlightedProductId] = useState(null);

  // Function to handle adding a product to the cart
  const handleAddToCart = (product) => {
    addToCart(product);
    setLocalAlert({ open: true, message: `${product.name} added to cart!`, severity: 'success' });
  };

  const handleCloseLocalAlert = () => {
    setLocalAlert({ ...localAlert, open: false });
  };

  // Search dialog handlers
  const handleOpenSearchDialog = () => {
    setSearchDialogOpen(true);
    setSearchTerm('');
    setHighlightedProductId(null);
  };

  const handleCloseSearchDialog = () => {
    setSearchDialogOpen(false);
    setSearchTerm('');
    setHighlightedProductId(null);
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  // Search and filter products
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    setSearchDialogOpen(false);

    // Find the first matching product to highlight
    const found = products.find(
      (p) =>
        fuzzyMatch(p.name, searchTerm.trim()) ||
        (p.category && fuzzyMatch(p.category, searchTerm.trim()))
    );
    setHighlightedProductId(found ? found._id : null);
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen message="Loading products..." />;
  }

  if (error) {
    return (
      <AlertDialog
        open={!!error}
        title="Error Loading Products"
        message={error}
        confirmText="OK"
        onConfirm={clearError}
        onCancel={clearError}
        showCancelButton={false}
      />
    );
  }

  // Filter featured products based on fuzzy search term
  let filteredProducts = products.slice(0, 8);
  if (searchTerm.trim()) {
    filteredProducts = products
      .filter(
        (p) =>
          fuzzyMatch(p.name, searchTerm.trim()) ||
          (p.category && fuzzyMatch(p.category, searchTerm.trim()))
      )
      .slice(0, 8);
  }

  return (
    <Box>
      {/* Top Bar with Search Icon */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          px: 3,
          pt: 2,
          backgroundColor: theme.palette.primary.main, // Ensure top bar background is black
        }}
      >
        <IconButton
          aria-label="search"
          onClick={handleOpenSearchDialog}
          sx={{
            color: theme.palette.secondary.main, // Yellow icon
            backgroundColor: 'transparent',
            borderRadius: '50%',
            border: `2px solid ${theme.palette.secondary.main}`, // Yellow border
            mr: 1,
            '&:hover': {
              backgroundColor: theme.palette.secondary.light,
            },
          }}
        >
          <SearchIcon />
        </IconButton>
      </Box>

      {/* Hero Section */}
      <Box
        sx={{
          backgroundColor: theme.palette.primary.main, // Pure black
          color: theme.palette.primary.contrastText,
          py: theme.spacing(8),
          textAlign: 'center',
          borderRadius: `0 0 ${theme.shape.borderRadius}px ${theme.shape.borderRadius}px`,
          mb: theme.spacing(4),
          // Keyframes for the animation
          '@keyframes fadeInScale': {
            '0%': { opacity: 0, transform: 'scale(0.8)' },
            '100%': { opacity: 1, transform: 'scale(1)' },
          },
          animation: 'fadeInScale 1s ease-out forwards', // Apply the animation to the whole section
        }}
      >
        <Container maxWidth="md">
          <Typography
            variant="h2" // CHANGED: Increased size from h3 to h2
            component="h1"
            gutterBottom
            sx={{
              fontWeight: 'bold',
              color: theme.palette.text.primary,
              // Apply animation delay for a staggered effect
              animation: 'fadeInScale 1s ease-out forwards',
              animationDelay: '0.2s',
              opacity: 0, // Start invisible for animation
            }}
          >
            Welcome to CRESKART!
          </Typography>
          <Typography
            variant="h5" // CHANGED: Increased size from h6 to h5
            component="p"
            sx={{
              mb: 4,
              color: theme.palette.text.secondary,
              // Apply animation delay for a staggered effect
              animation: 'fadeInScale 1s ease-out forwards',
              animationDelay: '0.4s',
              opacity: 0, // Start invisible for animation
            }}
          >
            Your one-stop shop for buying and selling products within B S Abdur Rahman Crescent Institute of Science and Technology .
          </Typography>
          {/* Removed "Shop Now" and "Sell Your Products" buttons in previous update */}
        </Container>
      </Box>

      {/* Featured Products Section */}
      <Container maxWidth="lg" sx={{ mb: 6 }}>
        <Typography variant="h4" component="h2" gutterBottom align="center" sx={{ mb: 4, color: theme.palette.text.primary, fontWeight: 'bold' }}>
          Featured Products
        </Typography>
        {filteredProducts.length === 0 ? (
          <Paper elevation={3} sx={{ p: 3, textAlign: 'center', borderRadius: theme.shape.borderRadius }}>
            <Typography variant="h6" color="text.secondary">
              No featured products available at the moment.
            </Typography>
          </Paper>
        ) : (
          <Grid container spacing={4} justifyContent="center">
            {filteredProducts.map((product) => (
              <Grid item key={product._id} xs={12} sm={6} md={4} lg={3}>
                <Box
                  sx={
                    highlightedProductId === product._id
                      ? {
                          border: `3px solid ${theme.palette.secondary.main}`,
                          borderRadius: theme.shape.borderRadius,
                          boxShadow: `0 0 16px 2px ${theme.palette.secondary.main}`,
                          transition: 'box-shadow 0.3s, border 0.3s',
                        }
                      : {}
                  }
                >
                  <ProductCard product={product} onAddToCart={handleAddToCart} />
                </Box>
              </Grid>
            ))}
          </Grid>
        )}
      </Container>

      {/* Categories Section */}
      <Box
        sx={{
          backgroundColor: theme.palette.primary.main, // Pure black
          py: theme.spacing(6),
          mb: theme.spacing(4),
          borderRadius: theme.shape.borderRadius,
        }}
      >
        <Container maxWidth="md" sx={{ textAlign: 'center' }}>
          <Typography variant="h4" component="h2" gutterBottom sx={{ mb: 3, color: theme.palette.text.primary, fontWeight: 'bold' }}>
            Explore Categories
          </Typography>
          <Button
            variant="outlined"
            color="secondary" // Yellow outline/text
            size="large"
            component={RouterLink}
            to="/products"
            startIcon={<CategoryIcon />}
            sx={{
              borderRadius: theme.shape.borderRadius,
              py: 1.5,
              px: 3,
            }}
          >
            View All Categories
          </Button>
        </Container>
      </Box>

      {/* Search Dialog */}
      <Dialog
        open={searchDialogOpen}
        onClose={handleCloseSearchDialog}
        maxWidth="xs"
        fullWidth
        PaperProps={{ // Apply theme to Dialog's Paper component
          sx: {
            backgroundColor: theme.palette.background.paper,
            color: theme.palette.text.primary,
            borderRadius: theme.shape.borderRadius,
          },
        }}
      >
        <DialogTitle sx={{ color: theme.palette.text.primary, fontWeight: 'bold' }}>
          Search Here
          <IconButton
            aria-label="close"
            onClick={handleCloseSearchDialog}
            sx={{
              position: 'absolute',
              right: 8,
              top: 8,
              color: theme.palette.text.secondary,
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers sx={{ borderColor: theme.palette.divider }}>
          <form onSubmit={handleSearchSubmit}>
            <TextField
              autoFocus
              fullWidth
              variant="outlined"
              placeholder="Search product"
              value={searchTerm}
              onChange={handleSearchChange}
              sx={{
                mt: 2,
                mb: 2,
                backgroundColor: 'transparent',
                '& .MuiOutlinedInput-root': {
                  borderRadius: theme.shape.borderRadius,
                  backgroundColor: 'rgba(255,255,255,0.05)', // Slightly visible input background
                  '& fieldset': {
                    borderColor: theme.palette.text.secondary,
                  },
                  '&:hover fieldset': {
                    borderColor: theme.palette.secondary.main,
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: theme.palette.secondary.main,
                  },
                },
                '& .MuiInputBase-input': {
                  color: theme.palette.text.primary,
                  fontWeight: 'bold',
                },
                '& .MuiInputLabel-root': {
                  color: theme.palette.text.secondary,
                },
                '& .MuiInputLabel-root.Mui-focused': {
                  color: theme.palette.secondary.main,
                },
                '& .MuiOutlinedInput-notchedOutline': {
                  borderColor: theme.palette.text.secondary,
                },
              }}
              InputProps={{
                style: {
                  color: theme.palette.text.primary,
                },
              }}
            />
            <Button
              type="submit"
              variant="contained"
              color="secondary" // Yellow button
              fullWidth
              sx={{ borderRadius: theme.shape.borderRadius, py: 1, fontWeight: 'bold' }}
            >
              Search
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Local Alert Dialog for Add to Cart feedback */}
      <AlertDialog
        open={localAlert.open}
        title={localAlert.severity === 'success' ? 'Success' : 'Error'}
        message={localAlert.message}
        confirmText="OK"
        onConfirm={handleCloseLocalAlert}
        onCancel={handleCloseLocalAlert}
        showCancelButton={false}
      />
    </Box>
  );
};

export default HomePage;
