// client/src/pages/Products/ProductDetailPage.jsx

import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Container,
  Button,
  Grid,
  Paper,
  CircularProgress,
  useTheme,
  Alert,
  AlertTitle,
} from '@mui/material';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

import { useProducts } from '../../contexts/ProductContext';
import { useCart } from '../../contexts/CartContext'; // Import useCart
import LoadingSpinner from '../../components/Common/LoadingSpinner';
import AlertDialog from '../../components/Common/AlertDialog';
import { formatPrice } from '../../utils/helper'; // Import formatPrice
import { API_BASE_URL } from '../../utils/constants'; // Import API_BASE_URL

/**
 * ProductDetailPage component displays detailed information about a single product.
 * It fetches product data based on the URL parameter and allows adding to cart.
 * Uses Material-UI for layout and styling.
 */
const ProductDetailPage = () => {
  const theme = useTheme();
  const { id } = useParams(); // Get product ID from URL parameters
  const navigate = useNavigate(); // For navigation (e.g., back button)

  // Destructure values from ProductContext
  const { products, isLoading: productsLoading, error: productsError, getProductById, clearError: clearProductsError } = useProducts();
  // Destructure addToCart from CartContext
  const { addToCart } = useCart(); // Use the useCart hook

  const [product, setProduct] = useState(null); // State to hold the specific product details
  const [loading, setLoading] = useState(true); // Local loading state for product fetching
  const [error, setError] = useState(null);   // Local error state for product not found
  const [localAlert, setLocalAlert] = useState({ open: false, message: '', severity: 'success' }); // For add to cart feedback

  useEffect(() => {
    // This effect runs when component mounts or `products` data from context changes
    if (!productsLoading && products.length > 0) {
      const foundProduct = getProductById(id);
      if (foundProduct) {
        setProduct(foundProduct);
        setLoading(false);
      } else {
        // If product not found in context's loaded products
        setError('Product not found.');
        setLoading(false);
      }
    } else if (!productsLoading && products.length === 0 && !productsError) {
      // If products context finished loading but has no products (and no error from context)
      setError('No products available or product not found.');
      setLoading(false);
    } else if (productsError) {
      // If there was an error loading products in the context
      setError(productsError);
      setLoading(false);
    }
  }, [id, products, productsLoading, productsError, getProductById]);

  // Function to handle adding the product to the cart
  const handleAddToCart = () => {
    if (product) {
      addToCart(product); // Call addToCart from CartContext
      setLocalAlert({ open: true, message: `${product.name} added to cart!`, severity: 'success' });
    }
  };

  // Close the local alert dialog
  const handleCloseLocalAlert = () => {
    setLocalAlert({ ...localAlert, open: false });
  };

  // Placeholder image if product.imageUrl is not provided or fails to load
  const placeholderImageUrl = `https://placehold.co/600x400/${theme.palette.background.paper.substring(1)}/${theme.palette.text.primary.substring(1)}?text=No+Image`;

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading product details..." />;
  }

  if (error) {
    return (
      <Container maxWidth="md" sx={{ mt: 5 }}>
        <Alert severity="error" sx={{ borderRadius: theme.shape.borderRadius }}>
          <AlertTitle>Error</AlertTitle>
          {error}
          <Box sx={{ mt: 2 }}>
            <Button
              variant="contained"
              color="primary"
              startIcon={<ArrowBackIcon />}
              onClick={() => navigate('/products')}
              sx={{ borderRadius: theme.shape.borderRadius }}
            >
              Back to Products
            </Button>
          </Box>
        </Alert>
      </Container>
    );
  }

  // If product is null after loading, it means it wasn't found
  if (!product) {
    return (
      <Container maxWidth="md" sx={{ mt: 5 }}>
        <Alert severity="warning" sx={{ borderRadius: theme.shape.borderRadius }}>
          <AlertTitle>Product Not Found</AlertTitle>
          The product you are looking for does not exist or is not available.
          <Box sx={{ mt: 2 }}>
            <Button
              variant="contained"
              color="primary"
              startIcon={<ArrowBackIcon />}
              onClick={() => navigate('/products')}
              sx={{ borderRadius: theme.shape.borderRadius }}
            >
              Back to Products
            </Button>
          </Box>
        </Alert>
      </Container>
    );
  }

  // Construct the full image URL by prepending the backend API base URL
  // API_BASE_URL is 'http://localhost:5000/api', so replace '/api' to get 'http://localhost:5000'
  const fullImageUrl = product.imageUrl ? `${API_BASE_URL.replace('/api', '')}${product.imageUrl}` : '';

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Button
        variant="outlined"
        color="primary"
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate('/products')}
        sx={{ mb: 3, borderRadius: theme.shape.borderRadius }}
      >
        Back to Products
      </Button>

      <Paper elevation={3} sx={{ p: 4, borderRadius: theme.shape.borderRadius }}>
        <Grid container spacing={4}>
          {/* Product Image */}
          <Grid item xs={12} md={6}>
            <Box
              component="img"
              src={fullImageUrl || placeholderImageUrl} // Use full image URL or placeholder
              alt={product.name}
              sx={{
                width: '100%',
                height: { xs: 300, md: 400 }, // Responsive height
                objectFit: 'contain', // Keep aspect ratio, fit within bounds
                borderRadius: theme.shape.borderRadius,
                border: `1px solid ${theme.palette.divider}`,
              }}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = placeholderImageUrl;
              }}
            />
          </Grid>

          {/* Product Details */}
          <Grid item xs={12} md={6}>
            <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold', color: theme.palette.text.primary }}>
              {product.name}
            </Typography>
            <Typography variant="h5" color="secondary" gutterBottom sx={{ fontWeight: 'bold', mb: 2 }}>
              {formatPrice(product.price)} {/* Use formatPrice helper */}
            </Typography>
            <Typography variant="body1" color="text.secondary" paragraph>
              {product.description}
            </Typography>
            <Box sx={{ mb: 3 }}>
              <Typography variant="body2" color="text.secondary">
                Category: <Box component="span" sx={{ fontWeight: 'bold' }}>{product.category}</Box>
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Seller: <Box component="span" sx={{ fontWeight: 'bold' }}>{product.sellerId}</Box> {/* In a real app, this would be seller's name */}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Status: <Box component="span" sx={{ fontWeight: 'bold', color: product.status === 'approved' ? theme.palette.success.main : theme.palette.warning.main }}>
                  {product.status.toUpperCase()}
                </Box>
              </Typography>
            </Box>

            <Button
              variant="contained"
              color="primary"
              size="large"
              startIcon={<ShoppingCartIcon />}
              onClick={handleAddToCart}
              sx={{
                borderRadius: theme.shape.borderRadius,
                py: 1.5,
                px: 3,
              }}
            >
              Add to Cart
            </Button>
          </Grid>
        </Grid>
      </Paper>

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
    </Container>
  );
};

export default ProductDetailPage;
