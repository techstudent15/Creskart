// client/src/pages/Admin/AdminDashboardPage.jsx

import React, { useState, useEffect } from 'react';
import {
  Box,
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Card,
  CardMedia,
  CardContent,
} from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CloseIcon from '@mui/icons-material/Close';

import productService from '../../services/productService';
import LoadingSpinner from '../../components/Common/LoadingSpinner';
import AlertDialog from '../../components/Common/AlertDialog';
import { useAuth } from '../../contexts/AuthContext';

/**
 * @typedef {Object} Product
 * @property {string} _id - Unique ID of the product.
 * @property {string} name - Name of the product.
 * @property {string} description - A brief description of the product.
 * @property {number} price - Price of the product.
 * @property {string} imageUrl - The URL of the product image.
 * @property {string} category - The category of the product.
 * @property {string} sellerId - ID of the seller.
 * @property {string} status - Product status ('pending', 'approved', 'rejected').
 * @property {Date} createdAt - Timestamp of product creation.
 */

/**
 * AdminDashboardPage component for managing product approvals.
 * Only accessible by users with 'admin' role.
 * Displays pending products and allows approval/rejection.
 */
const AdminDashboardPage = () => {
  const theme = useTheme();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [tabValue, setTabValue] = useState(0); // State for tabs (Pending, Approved, Rejected)
  const [products, setProducts] = useState([]); // All products fetched
  const [loading, setLoading] = useState(true); // Loading state for product fetching
  const [error, setError] = useState(null); // Error state for product operations or authorization
  const [openDialog, setOpenDialog] = useState(false); // State for product detail dialog
  const [selectedProduct, setSelectedProduct] = useState(null); // Product selected for detail view
  const [actionAlert, setActionAlert] = useState({ open: false, message: '', severity: 'success' }); // For action feedback

  // Filter products based on the selected tab
  const pendingProducts = products.filter(p => p.status === 'pending');
  const approvedProducts = products.filter(p => p.status === 'approved');
  const rejectedProducts = products.filter(p => p.status === 'rejected');

  /**
   * Fetches products from the backend for admin review.
   */
  const fetchProductsForAdmin = async () => {
    setLoading(true);
    setError(null);
    try {
      const fetchedProducts = await productService.getAllProductsForAdmin();
      setProducts(fetchedProducts);
    } catch (err) {
      console.error('Failed to fetch products for admin:', err);
      setError(err.response?.data?.message || 'Failed to load products for administration.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading) {
      if (isAuthenticated && user?.role === 'admin') {
        fetchProductsForAdmin();
      } else if (!isAuthenticated) {
        setError('You must be logged in to access this page.');
        setLoading(false);
      } else if (user?.role !== 'admin') {
        setError('You are not authorized to view this page.');
        setLoading(false);
      }
    }
  }, [isAuthenticated, user, authLoading]);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  /**
   * Handles the approval or rejection of a product.
   * @param {string} productId - The ID of the product to update.
   * @param {'approved' | 'rejected'} newStatus - The new status for the product.
   */
  const handleProductStatusChange = async (productId, newStatus) => {
    setLoading(true); // Set loading while status is being updated
    setError(null);
    try {
      await productService.updateProductStatus(productId, newStatus);
      await fetchProductsForAdmin(); // Re-fetch products to reflect the change
      setActionAlert({
        open: true,
        message: `Product ${newStatus} successfully!`,
        severity: 'success',
      });
    } catch (err) {
      console.error(`Failed to ${newStatus} product:`, err);
      setError(err.response?.data?.message || `Failed to update product status to ${newStatus}.`);
      setActionAlert({
        open: true,
        message: `Failed to ${newStatus} product: ${err.response?.data?.message || 'Unknown error'}`,
        severity: 'error',
      });
    } finally {
      setLoading(false); // Reset loading state
    }
  };

  const handleViewDetails = (product) => {
    setSelectedProduct(product);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedProduct(null);
  };

  const handleCloseActionAlert = () => {
    setActionAlert({ ...actionAlert, open: false });
  };

  const placeholderImageUrl = `https://placehold.co/400x300/${theme.palette.secondary.dark.substring(1)}/${theme.palette.text.primary.substring(1)}?text=No+Image`;


  if (authLoading || loading) {
    return <LoadingSpinner fullScreen message="Loading admin dashboard..." />;
  }

  // If there's an authorization error, display it
  if (error && (!isAuthenticated || user?.role !== 'admin')) {
    return (
      <Container maxWidth="md" sx={{ mt: 5 }}>
        <Alert severity="error" sx={{ borderRadius: theme.shape.borderRadius }}>
          <AlertTitle>Access Denied</AlertTitle>
          {error}
          <Typography variant="body2" sx={{ mt: 1 }}>
            Please ensure you are logged in as an administrator to access this page.
          </Typography>
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom sx={{ color: theme.palette.text.primary, fontWeight: 'bold' }}>
        Admin Dashboard
      </Typography>

      <Paper elevation={3} sx={{ p: 3, borderRadius: theme.shape.borderRadius }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          aria-label="admin dashboard tabs"
          variant="fullWidth"
          indicatorColor="secondary" // Yellow indicator
          textColor="secondary" // Yellow text for tabs
          sx={{ mb: 3 }}
        >
          <Tab label={`Pending Products (${pendingProducts.length})`} />
          <Tab label={`Approved Products (${approvedProducts.length})`} />
          <Tab label={`Rejected Products (${rejectedProducts.length})`} />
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

        {tabValue === 0 && (
          <Box>
            <Typography variant="h5" gutterBottom sx={{ color: theme.palette.text.primary }}>
              Products Pending Approval
            </Typography>
            {pendingProducts.length === 0 ? (
              <Typography variant="body1" color="text.secondary">
                No products currently pending approval.
              </Typography>
            ) : (
              <TableContainer component={Paper} sx={{ borderRadius: theme.shape.borderRadius }}>
                <Table aria-label="pending products table">
                  <TableHead>
                    <TableRow sx={{ backgroundColor: theme.palette.primary.light }}> {/* Darker row for header */}
                      <TableCell sx={{ color: theme.palette.text.primary }}>Product Name</TableCell>
                      <TableCell sx={{ color: theme.palette.text.primary }}>Category</TableCell>
                      <TableCell align="right" sx={{ color: theme.palette.text.primary }}>Price</TableCell>
                      <TableCell sx={{ color: theme.palette.text.primary }}>Seller ID</TableCell>
                      <TableCell align="center" sx={{ color: theme.palette.text.primary }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {pendingProducts.map((product) => (
                      <TableRow key={product._id} sx={{ '&:nth-of-type(odd)': { backgroundColor: theme.palette.background.paper } }}> {/* Ensure rows have background */}
                        <TableCell sx={{ color: theme.palette.text.primary }}>{product.name}</TableCell>
                        <TableCell sx={{ color: theme.palette.text.primary }}>{product.category}</TableCell>
                        <TableCell align="right" sx={{ color: theme.palette.text.primary }}>${product.price.toFixed(2)}</TableCell>
                        <TableCell sx={{ color: theme.palette.text.secondary }}>{product.sellerId}</TableCell>
                        <TableCell align="center">
                          <Button
                            variant="outlined"
                            color="secondary" // Yellow outline/text
                            size="small"
                            startIcon={<VisibilityIcon />}
                            onClick={() => handleViewDetails(product)}
                            sx={{ mr: 1, borderRadius: theme.shape.borderRadius }}
                          >
                            View
                          </Button>
                          <Button
                            variant="contained"
                            color="success" // Standard green for success
                            size="small"
                            startIcon={<CheckCircleOutlineIcon />}
                            onClick={() => handleProductStatusChange(product._id, 'approved')}
                            sx={{ mr: 1, borderRadius: theme.shape.borderRadius }}
                          >
                            Approve
                          </Button>
                          <Button
                            variant="contained"
                            color="error" // Standard red for error
                            size="small"
                            startIcon={<CancelOutlinedIcon />}
                            onClick={() => handleProductStatusChange(product._id, 'rejected')}
                            sx={{ borderRadius: theme.shape.borderRadius }}
                          >
                            Reject
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Box>
        )}

        {tabValue === 1 && (
          <Box>
            <Typography variant="h5" gutterBottom sx={{ color: theme.palette.success.main }}>
              Approved Products
            </Typography>
            {approvedProducts.length === 0 ? (
              <Typography variant="body1" color="text.secondary">
                No products have been approved yet.
              </Typography>
            ) : (
              <TableContainer component={Paper} sx={{ borderRadius: theme.shape.borderRadius }}>
                <Table aria-label="approved products table">
                  <TableHead>
                    <TableRow sx={{ backgroundColor: theme.palette.primary.light }}>
                      <TableCell sx={{ color: theme.palette.text.primary }}>Product Name</TableCell>
                      <TableCell sx={{ color: theme.palette.text.primary }}>Category</TableCell>
                      <TableCell align="right" sx={{ color: theme.palette.text.primary }}>Price</TableCell>
                      <TableCell sx={{ color: theme.palette.text.primary }}>Seller ID</TableCell>
                      <TableCell align="center" sx={{ color: theme.palette.text.primary }}>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {approvedProducts.map((product) => (
                      <TableRow key={product._id} sx={{ '&:nth-of-type(odd)': { backgroundColor: theme.palette.background.paper } }}>
                        <TableCell sx={{ color: theme.palette.text.primary }}>{product.name}</TableCell>
                        <TableCell sx={{ color: theme.palette.text.primary }}>{product.category}</TableCell>
                        <TableCell align="right" sx={{ color: theme.palette.text.primary }}>${product.price.toFixed(2)}</TableCell>
                        <TableCell sx={{ color: theme.palette.text.secondary }}>{product.sellerId}</TableCell>
                        <TableCell align="center">
                          <Typography variant="body2" color="success.main">
                            Approved
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Box>
        )}

        {tabValue === 2 && (
          <Box>
            <Typography variant="h5" gutterBottom sx={{ color: theme.palette.error.main }}>
              Rejected Products
            </Typography>
            {rejectedProducts.length === 0 ? (
              <Typography variant="body1" color="text.secondary">
                No products have been rejected yet.
              </Typography>
            ) : (
              <TableContainer component={Paper} sx={{ borderRadius: theme.shape.borderRadius }}>
                <Table aria-label="rejected products table">
                  <TableHead>
                    <TableRow sx={{ backgroundColor: theme.palette.primary.light }}>
                      <TableCell sx={{ color: theme.palette.text.primary }}>Product Name</TableCell>
                      <TableCell sx={{ color: theme.palette.text.primary }}>Category</TableCell>
                      <TableCell align="right" sx={{ color: theme.palette.text.primary }}>Price</TableCell>
                      <TableCell sx={{ color: theme.palette.text.primary }}>Seller ID</TableCell>
                      <TableCell align="center" sx={{ color: theme.palette.text.primary }}>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {rejectedProducts.map((product) => (
                      <TableRow key={product._id} sx={{ '&:nth-of-type(odd)': { backgroundColor: theme.palette.background.paper } }}>
                        <TableCell sx={{ color: theme.palette.text.primary }}>{product.name}</TableCell>
                        <TableCell sx={{ color: theme.palette.text.primary }}>{product.category}</TableCell>
                        <TableCell align="right" sx={{ color: theme.palette.text.primary }}>${product.price.toFixed(2)}</TableCell>
                        <TableCell sx={{ color: theme.palette.text.secondary }}>{product.sellerId}</TableCell>
                        <TableCell align="center">
                          <Typography variant="body2" color="error.main">
                            Rejected
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Box>
        )}
      </Paper>

      {/* Product Detail Dialog */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        maxWidth="sm"
        fullWidth
        sx={{
          '& .MuiDialog-paper': {
            borderRadius: theme.shape.borderRadius,
            backgroundColor: theme.palette.background.paper, // Ensure dialog background is dark
            color: theme.palette.text.primary, // Ensure dialog text is white
          },
        }}
      >
        <DialogTitle sx={{ m: 0, p: 2, color: theme.palette.text.primary }}> {/* Dialog title color */}
          Product Details
          <IconButton
            aria-label="close"
            onClick={handleCloseDialog}
            sx={{
              position: 'absolute',
              right: 8,
              top: 8,
              color: theme.palette.text.secondary, // Close icon color
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers sx={{ borderColor: theme.palette.divider }}> {/* Divider color */}
          {selectedProduct && (
            <Card sx={{ boxShadow: 'none', backgroundColor: 'transparent' }}> {/* Card in dialog should have transparent background */}
              <CardMedia
                component="img"
                height="250"
                image={selectedProduct.imageUrl || placeholderImageUrl}
                alt={selectedProduct.name}
                sx={{ objectFit: 'contain', mb: 2, borderRadius: theme.shape.borderRadius, border: `1px solid ${theme.palette.divider}` }}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = placeholderImageUrl;
                }}
              />
              <CardContent sx={{ p: 0 }}>
                <Typography variant="h6" gutterBottom sx={{ color: theme.palette.text.primary }}> {/* Text color */}
                  {selectedProduct.name}
                </Typography>
                <Typography variant="body1" color="text.secondary" paragraph> {/* Text color */}
                  {selectedProduct.description}
                </Typography>
                <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: theme.palette.secondary.main }}> {/* Price color */}
                  Price: ${selectedProduct.price.toFixed(2)}
                </Typography>
                <Typography variant="body2" color="text.secondary"> {/* Text color */}
                  Category: {selectedProduct.category}
                </Typography>
                <Typography variant="body2" color="text.secondary"> {/* Text color */}
                  Seller ID: {selectedProduct.sellerId}
                </Typography>
                <Typography variant="body2" color="text.secondary"> {/* Text color */}
                  Status: <Box component="span" sx={{ fontWeight: 'bold', color: selectedProduct.status === 'pending' ? theme.palette.warning.main : selectedProduct.status === 'approved' ? theme.palette.success.main : theme.palette.error.main }}>
                    {selectedProduct.status.toUpperCase()}
                  </Box>
                </Typography>
                <Typography variant="body2" color="text.secondary"> {/* Text color */}
                  Registered On: {new Date(selectedProduct.createdAt).toLocaleDateString()}
                </Typography>
              </CardContent>
            </Card>
          )}
        </DialogContent>
        <DialogActions sx={{ backgroundColor: theme.palette.background.paper }}> {/* Dialog actions background */}
          <Button
            onClick={handleCloseDialog}
            sx={{
              color: theme.palette.text.secondary,
              borderRadius: theme.shape.borderRadius,
            }}
          >
            Close
          </Button>
          {selectedProduct?.status === 'pending' && (
            <>
              <Button
                variant="contained"
                color="success"
                onClick={() => {
                  handleProductStatusChange(selectedProduct._id, 'approved');
                  handleCloseDialog();
                }}
                startIcon={<CheckCircleOutlineIcon />}
                sx={{ borderRadius: theme.shape.borderRadius }}
              >
                Approve
              </Button>
              <Button
                variant="contained"
                color="error"
                onClick={() => {
                  handleProductStatusChange(selectedProduct._id, 'rejected');
                  handleCloseDialog();
                }}
                startIcon={<CancelOutlinedIcon />}
                sx={{ borderRadius: theme.shape.borderRadius }}
              >
                Reject
              </Button>
            </>
          )}
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default AdminDashboardPage;