// client/src/pages/Seller/SellerProductsPage.jsx

import React, { useState, useEffect } from 'react';
import {
  Box, // Added Box import
  Typography,
  Container,
  Paper,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  CircularProgress,
  Alert,
  AlertTitle,
  useTheme,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  CardMedia,
  Grid, // Added Grid import
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CloseIcon from '@mui/icons-material/Close';
import SaveIcon from '@mui/icons-material/Save';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline'; // Added AddCircleOutlineIcon import

import { useNavigate, Link as RouterLink } from 'react-router-dom';

import { useAuth } from '../../contexts/AuthContext'; // To check user role
import productService from '../../services/productService'; // Product service for API calls
import LoadingSpinner from '../../components/Common/LoadingSpinner';
import AlertDialog from '../../components/Common/AlertDialog';
import useForm from '../../hooks/useForm'; // Custom hook for form management

/**
 * @typedef {Object} Product
 * @property {string} _id - Unique ID of the product.
 * @property {string} name - Name of the product.
 * @property {string} description - Description of the product.
 * @property {number} price - Price of the product.
 * @property {string} imageUrl - URL of the product image.
 * @property {string} category - Category of the product.
 * @property {string} sellerId - ID of the seller.
 * @property {string} status - Product status ('pending', 'approved', 'rejected').
 * @property {Date} createdAt - Timestamp of product creation.
 */

/**
 * SellerProductsPage component displays a detailed list of all products registered by the seller.
 * It allows sellers to view, edit, and potentially delete their products.
 * Products are categorized by their approval status.
 * Only accessible by users with 'seller' role.
 */
const SellerProductsPage = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth(); // Get auth state

  const [tabValue, setTabValue] = useState(0); // State for tabs (Pending, Approved, Rejected)
  const [products, setProducts] = useState([]); // Seller's products
  const [loading, setLoading] = useState(true); // Loading state for data fetching
  const [error, setError] = useState(null);     // Error state for data fetching or authorization
  const [dialogOpen, setDialogOpen] = useState(false); // State for AlertDialog visibility
  const [dialogMessage, setDialogMessage] = useState(''); // Message for AlertDialog
  const [actionAlert, setActionAlert] = useState({ open: false, message: '', severity: 'success' }); // For action feedback
  const [editProductDialogOpen, setEditProductDialogOpen] = useState(false); // State for edit product dialog
  const [currentProductToEdit, setCurrentProductToEdit] = useState(null); // Product being edited

  // Filter products based on their status for display in product tabs
  const pendingProducts = products.filter(p => p.status === 'pending');
  const approvedProducts = products.filter(p => p.status === 'approved');
  const rejectedProducts = products.filter(p => p.status === 'rejected');

  /**
   * Fetches seller's products from the backend.
   */
  const fetchSellerProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      if (user?._id) {
        const sellerProducts = await productService.getProductsBySeller(user._id);
        setProducts(sellerProducts);
      }
    } catch (err) {
      console.error('Failed to fetch seller products:', err);
      setError(err.response?.data?.message || 'Failed to load your products.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated) {
        navigate('/login', { state: { from: '/seller/products' } });
      } else if (user?.role !== 'seller') {
        setError('You are not authorized to access this page. Only sellers can view their products.');
        setTimeout(() => navigate('/'), 3000);
      } else {
        fetchSellerProducts();
      }
    }
  }, [isAuthenticated, user, authLoading, navigate]);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setError(null);
  };

  const handleCloseActionAlert = () => {
    setActionAlert({ ...actionAlert, open: false });
  };

  // --- Edit Product Dialog Logic ---
  const initialEditValues = {
    name: '',
    description: '',
    price: '',
    category: '',
    imageUrl: '',
  };

  const validateEditProduct = (values) => {
    const errors = {};
    if (!values.name) errors.name = 'Product Name is required';
    if (!values.description) errors.description = 'Description is required';
    if (!values.price) errors.price = 'Price is required';
    else if (isNaN(values.price) || Number(values.price) <= 0) errors.price = 'Price must be a positive number';
    if (!values.category) errors.category = 'Category is required';
    if (!values.imageUrl) errors.imageUrl = 'Image URL is required';
    else if (!/^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i.test(values.imageUrl)) errors.imageUrl = 'Invalid image URL format';
    return errors;
  };

  const {
    values: editValues,
    errors: editErrors,
    handleChange: handleEditChange,
    handleSubmit: handleEditSubmit,
    setValues: setEditFormValues,
    isSubmitting: isEditing,
  } = useForm(initialEditValues, validateEditProduct);

  const handleEditClick = (product) => {
    setCurrentProductToEdit(product);
    setEditFormValues({
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category,
      imageUrl: product.imageUrl,
    });
    setEditProductDialogOpen(true);
  };

  const handleCloseEditDialog = () => {
    setEditProductDialogOpen(false);
    setCurrentProductToEdit(null);
  };

  const handleUpdateProduct = async (validatedValues) => {
    if (!currentProductToEdit) return;

    setActionAlert({ open: false, message: '', severity: 'success' }); // Clear previous alerts
    try {
      const updatedProductData = {
        ...validatedValues,
        price: Number(validatedValues.price),
      };
      await productService.updateProduct(currentProductToEdit._id, updatedProductData);
      setActionAlert({ open: true, message: 'Product updated successfully!', severity: 'success' });
      fetchSellerProducts(); // Re-fetch products to show updated data
      handleCloseEditDialog();
    } catch (err) {
      console.error('Failed to update product:', err);
      setActionAlert({
        open: true,
        message: err.response?.data?.message || 'Failed to update product.',
        severity: 'error',
      });
    }
  };

  const handleDeleteProduct = async (productId) => {
    setActionAlert({ open: false, message: '', severity: 'success' }); // Clear previous alerts
    if (window.confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
      try {
        await productService.deleteProduct(productId);
        setActionAlert({ open: true, message: 'Product deleted successfully!', severity: 'success' });
        fetchSellerProducts(); // Re-fetch products
      } catch (err) {
        console.error('Failed to delete product:', err);
        setActionAlert({
          open: true,
          message: err.response?.data?.message || 'Failed to delete product.',
          severity: 'error',
        });
      }
    }
  };
  // --- End Edit Product Dialog Logic ---

  // Show loading spinner while authentication or data is being fetched
  if (authLoading || loading) {
    return <LoadingSpinner fullScreen message="Loading your products..." />;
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
        <AlertDialog
          open={dialogOpen}
          title="Authorization Error"
          message={dialogMessage || error}
          confirmText="OK"
          onConfirm={handleDialogClose}
          onCancel={handleDialogClose}
          showCancelButton={false}
        />
      </Container>
    );
  }

  const renderProductTable = (productsToDisplay) => (
    productsToDisplay.length === 0 ? (
      <Typography variant="body1" color="text.secondary" sx={{ mt: 2 }}>
        No products found in this category.
      </Typography>
    ) : (
      <TableContainer component={Paper} sx={{ borderRadius: theme.shape.borderRadius, mt: 2 }}>
        <Table aria-label="seller products table">
          <TableHead>
            <TableRow sx={{ backgroundColor: theme.palette.grey[100] }}>
              <TableCell>Product Name</TableCell>
              <TableCell>Category</TableCell>
              <TableCell align="right">Price</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Date Registered</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {productsToDisplay.map((product) => (
              <TableRow key={product._id}>
                <TableCell>{product.name}</TableCell>
                <TableCell>{product.category}</TableCell>
                <TableCell align="right">${product.price.toFixed(2)}</TableCell>
                <TableCell>
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: 'bold',
                      color:
                        product.status === 'pending' ? theme.palette.warning.main :
                        product.status === 'approved' ? theme.palette.success.main :
                        theme.palette.error.main,
                    }}
                  >
                    {product.status.toUpperCase()}
                  </Typography>
                </TableCell>
                <TableCell>{new Date(product.createdAt).toLocaleDateString()}</TableCell>
                <TableCell align="center">
                  <IconButton
                    color="primary"
                    aria-label="edit product"
                    onClick={() => handleEditClick(product)}
                    sx={{ mr: 1 }}
                  >
                    <EditIcon />
                  </IconButton>
                  <IconButton
                    color="error"
                    aria-label="delete product"
                    onClick={() => handleDeleteProduct(product._id)}
                  >
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    )
  );

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Button
        variant="outlined"
        color="primary"
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate('/seller/dashboard')}
        sx={{ mb: 3, borderRadius: theme.shape.borderRadius }}
      >
        Back to Dashboard
      </Button>

      <Typography variant="h4" component="h1" gutterBottom sx={{ color: theme.palette.primary.dark, fontWeight: 'bold' }}>
        My Products
      </Typography>
      <Typography variant="h6" color="text.secondary" gutterBottom>
        Manage your registered products and their approval status.
      </Typography>

      <Box sx={{ mb: 3 }}>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddCircleOutlineIcon />}
          component={RouterLink}
          to="/seller/register-product"
          sx={{ mr: 2, borderRadius: theme.shape.borderRadius, py: 1 }}
        >
          Register New Product
        </Button>
      </Box>

      <Paper elevation={3} sx={{ p: 3, borderRadius: theme.shape.borderRadius }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          aria-label="product status tabs"
          variant="fullWidth"
          indicatorColor="primary"
          textColor="primary"
          sx={{ mb: 3 }}
        >
          <Tab label={`Pending (${pendingProducts.length})`} />
          <Tab label={`Approved (${approvedProducts.length})`} />
          <Tab label={`Rejected (${rejectedProducts.length})`} />
        </Tabs>

        {actionAlert.open && (
          <Alert
            severity={actionAlert.severity}
            onClose={handleCloseActionAlert}
            sx={{ mb: 2, borderRadius: theme.shape.borderRadius }}
          >
            {actionAlert.message}
          </Alert>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 2, borderRadius: theme.shape.borderRadius }}>
            <AlertTitle>Error</AlertTitle>
            {error}
          </Alert>
        )}

        {tabValue === 0 && renderProductTable(pendingProducts)}
        {tabValue === 1 && renderProductTable(approvedProducts)}
        {tabValue === 2 && renderProductTable(rejectedProducts)}
      </Paper>

      {/* Edit Product Dialog */}
      <Dialog
        open={editProductDialogOpen}
        onClose={handleCloseEditDialog}
        maxWidth="sm"
        fullWidth
        sx={{
          '& .MuiDialog-paper': {
            borderRadius: theme.shape.borderRadius,
          },
        }}
      >
        <DialogTitle sx={{ m: 0, p: 2 }}>
          Edit Product: {currentProductToEdit?.name}
          <IconButton
            aria-label="close"
            onClick={handleCloseEditDialog}
            sx={{
              position: 'absolute',
              right: 8,
              top: 8,
              color: (theme) => theme.palette.grey[500],
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          {currentProductToEdit && (
            <form onSubmit={(e) => handleEditSubmit(e, handleUpdateProduct)}>
              <Grid container spacing={2} sx={{ mt: 1 }}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Product Name"
                    name="name"
                    value={editValues.name}
                    onChange={handleEditChange}
                    error={!!editErrors.name}
                    helperText={editErrors.name}
                    variant="outlined"
                    size="small"
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Description"
                    name="description"
                    value={editValues.description}
                    onChange={handleEditChange}
                    error={!!editErrors.description}
                    helperText={editErrors.description}
                    variant="outlined"
                    multiline
                    rows={3}
                    size="small"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Price"
                    name="price"
                    type="number"
                    value={editValues.price}
                    onChange={handleEditChange}
                    error={!!editErrors.price}
                    helperText={editErrors.price}
                    variant="outlined"
                    size="small"
                    inputProps={{ step: "0.01", min: "0" }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    select
                    label="Category"
                    name="category"
                    value={editValues.category}
                    onChange={handleEditChange}
                    error={!!editErrors.category}
                    helperText={editErrors.category}
                    variant="outlined"
                    size="small"
                  >
                    <MenuItem value="">Select Category</MenuItem>
                    <MenuItem value="Electronics">Electronics</MenuItem>
                    <MenuItem value="Books">Books</MenuItem>
                    <MenuItem value="Clothing">Clothing</MenuItem>
                    <MenuItem value="Stationery">Stationery</MenuItem>
                    <MenuItem value="Sports">Sports Equipment</MenuItem>
                    <MenuItem value="Others">Others</MenuItem>
                  </TextField>
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Image URL"
                    name="imageUrl"
                    value={editValues.imageUrl}
                    onChange={handleEditChange}
                    error={!!editErrors.imageUrl}
                    helperText={editErrors.imageUrl}
                    variant="outlined"
                    size="small"
                  />
                  {editValues.imageUrl && (
                    <Box sx={{ mt: 1, textAlign: 'center' }}>
                      <CardMedia
                        component="img"
                        image={editValues.imageUrl}
                        alt="Product Preview"
                        sx={{ maxWidth: 150, maxHeight: 150, objectFit: 'contain', borderRadius: theme.shape.borderRadius, border: `1px solid ${theme.palette.divider}` }}
                      />
                    </Box>
                  )}
                </Grid>
              </Grid>
            </form>
          )}
        </DialogContent>
        <DialogActions>
          <Button
            onClick={handleCloseEditDialog}
            sx={{
              color: theme.palette.text.secondary,
              borderRadius: theme.shape.borderRadius,
            }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="primary"
            onClick={(e) => handleEditSubmit(e, handleUpdateProduct)}
            disabled={isEditing}
            startIcon={isEditing ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />}
            sx={{ borderRadius: theme.shape.borderRadius }}
          >
            {isEditing ? 'Saving...' : 'Save Changes'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* General Error Dialog */}
      <AlertDialog
        open={dialogOpen}
        title="Error"
        message={dialogMessage || error}
        confirmText="OK"
        onConfirm={handleDialogClose}
        onCancel={handleDialogClose}
        showCancelButton={false}
      />
    </Container>
  );
};

export default SellerProductsPage;
