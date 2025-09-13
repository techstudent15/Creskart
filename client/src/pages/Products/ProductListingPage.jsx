// client/src/pages/Products/ProductListingPage.jsx

import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Container,
  Grid,
  CircularProgress,
  useTheme,
  Alert,
  AlertTitle,
  TextField,
  InputAdornment,
  Paper,
  Button, // Added Button import for clarity if used in filters
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';

import { useProducts } from '../../contexts/ProductContext';
import { useCart } from '../../contexts/CartContext';
import ProductCard from '../../components/ProductCard/ProductCard';
import CategoryFilter from '../../components/CategoryFilter/CategoryFilter';
import PriceRangeSlider from '../../components/PriceRangeSlider/PriceRangeSlider';
import LoadingSpinner from '../../components/Common/LoadingSpinner';
import AlertDialog from '../../components/Common/AlertDialog';
import { formatPrice } from '../../utils/helper'; // Import formatPrice
import { API_BASE_URL } from '../../utils/constants'; // Import API_BASE_URL (though not directly used in this file for image URLs, it's a common import)

/**
 * ProductListingPage component displays a list of products with filtering options.
 * It integrates CategoryFilter and PriceRangeSlider components.
 * Uses ProductContext to manage product data and filtering, and CartContext to add to cart.
 */
const ProductListingPage = () => {
  const theme = useTheme();
  // Destructure values and functions from ProductContext
  const { products, filteredProducts, categories, isLoading, error, applyFilters, clearError } = useProducts();
  // Destructure addToCart from CartContext
  const { addToCart } = useCart();

  // State for filter values
  const [selectedCategory, setSelectedCategory] = useState('');
  const [priceRange, setPriceRange] = useState([0, 10000]); // Default price range
  const [searchQuery, setSearchQuery] = useState('');

  // Local alert for add to cart feedback
  const [localAlert, setLocalAlert] = useState({ open: false, message: '', severity: 'success' });

  // Determine min and max price for the slider based on all available products (not just filtered)
  // This ensures the slider range covers all possibilities, even if current filters hide some products.
  const allProductPrices = products.map(p => p.price);
  const minAvailablePrice = allProductPrices.length > 0 ? Math.min(...allProductPrices) : 0;
  const maxAvailablePrice = allProductPrices.length > 0 ? Math.max(...allProductPrices) : 10000; // Default max if no products

  // Update filters whenever filter states change
  useEffect(() => {
    applyFilters({
      category: selectedCategory,
      minPrice: priceRange[0],
      maxPrice: priceRange[1],
      searchQuery: searchQuery,
    });
  }, [selectedCategory, priceRange, searchQuery, applyFilters, products]); // Added 'products' to dependency array

  /**
   * Handles category selection change from CategoryFilter.
   * @param {string} category - The newly selected category.
   */
  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
  };

  /**
   * Handles price range change from PriceRangeSlider (while dragging).
   * Note: We use onRangeCommitted for actual filtering to avoid excessive re-renders during drag.
   * @param {number[]} newRange - The new price range [min, max].
   */
  const handlePriceRangeChange = (newRange) => {
    // This can be used for visual updates while dragging, but actual filter applied on committed
    // We update the local state immediately for smooth slider movement
    setPriceRange(newRange);
  };

  /**
   * Handles price range change committed (when user stops dragging slider or inputs values).
   * @param {number[]} finalRange - The final selected price range [min, max].
   */
  const handlePriceRangeCommitted = (finalRange) => {
    setPriceRange(finalRange); // This will trigger useEffect and applyFilters
  };

  /**
   * Handles search query input change.
   * @param {React.ChangeEvent<HTMLInputElement>} event - The change event from the TextField.
   */
  const handleSearchChange = (event) => {
    setSearchQuery(event.target.value);
  };

  /**
   * Handles adding a product to the cart.
   * @param {Object} product - The product to add to cart.
   */
  const handleAddToCart = (product) => {
    addToCart(product);
    setLocalAlert({ open: true, message: `${product.name} added to cart!`, severity: 'success' });
  };

  // Close the local alert dialog
  const handleCloseLocalAlert = () => {
    setLocalAlert({ ...localAlert, open: false });
  };

  // Show loading spinner while products are being fetched
  if (isLoading) {
    return <LoadingSpinner fullScreen message="Loading products..." />;
  }

  // Display error if products failed to load from context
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

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom sx={{ color: theme.palette.text.primary, fontWeight: 'bold' }}>
        All Products
      </Typography>

      {/* Filter Section - Now Aligned Horizontally */}
      <Paper elevation={3} sx={{ p: 2, borderRadius: theme.shape.borderRadius, mb: 2 }}> {/* Reduced mb to bring products higher */}
        <Typography variant="h6" gutterBottom sx={{ color: theme.palette.text.primary, fontWeight: 'bold', mb: 2 }}>
          Filters
        </Typography>
        <Grid container spacing={2} alignItems="center"> {/* Align items to center vertically */}
          <Grid item xs={12} sm={6} md={3}> {/* Search Products */}
            <TextField
              fullWidth
              label="Search Products"
              variant="outlined"
              size="small"
              value={searchQuery}
              onChange={handleSearchChange}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: theme.palette.text.secondary }} />
                  </InputAdornment>
                ),
              }}
              sx={{ borderRadius: theme.shape.borderRadius }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}> {/* Category Filter */}
            <CategoryFilter
              categories={categories}
              selectedCategory={selectedCategory}
              onCategoryChange={handleCategoryChange}
            />
          </Grid>
          <Grid item xs={12} sm={12} md={6} lg={6}> {/* Price Range Slider - takes more space */}
            <Box sx={{ px: 2, pt: 1 }}> {/* Add padding for slider aesthetics */}
              <PriceRangeSlider
                initialRange={priceRange}
                minPrice={minAvailablePrice}
                maxPrice={maxAvailablePrice}
                onRangeChange={handlePriceRangeChange}
                onRangeCommitted={handlePriceRangeCommitted}
              />
            </Box>
          </Grid>
          {/* Removed Apply Filters button as filtering is instant */}
        </Grid>
      </Paper>

      {/* Product Listing Section */}
      <Grid container spacing={3} sx={{ mt: 0 }}> {/* Removed margin-top to bring products higher */}
        {filteredProducts.length === 0 ? (
          <Grid item xs={12}>
            <Paper elevation={3} sx={{ p: 3, textAlign: 'center', borderRadius: theme.shape.borderRadius }}>
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No products found matching your criteria.
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Try adjusting your filters or clearing the search query.
              </Typography>
            </Paper>
          </Grid>
        ) : (
          // Product cards will be displayed horizontally within their own grid items
          // The ProductCard component itself handles its internal horizontal layout
          <Grid container item xs={12} spacing={3}> {/* Nested Grid for product cards */}
            {filteredProducts.map((product) => (
              <Grid item key={product._id} xs={12} sm={6} md={6} lg={4}> {/* Adjust grid item size for horizontal cards */}
                <ProductCard product={product} onAddToCart={handleAddToCart} />
              </Grid>
            ))}
          </Grid>
        )}
      </Grid>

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

export default ProductListingPage;
