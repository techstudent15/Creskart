// client/src/pages/Seller/SellerDashboardPage.jsx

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
  Grid,
  Dialog, // For OTP verification dialog
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
} from '@mui/material';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import ListAltIcon from '@mui/icons-material/ListAlt';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import DeliveryDiningIcon from '@mui/icons-material/DeliveryDining';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import SendIcon from '@mui/icons-material/Send'; // For send OTP
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser'; // For verify OTP
import CloseIcon from '@mui/icons-material/Close'; // For dialog close

import { useNavigate, Link as RouterLink } from 'react-router-dom';

import { useAuth } from '../../contexts/AuthContext';
import productService from '../../services/productService';
import orderService from '../../services/orderService'; // Import orderService
import LoadingSpinner from '../../components/Common/LoadingSpinner';
import AlertDialog from '../../components/Common/AlertDialog';

/**
 * @typedef {Object} Product
 * @property {string} _id - Unique ID of the product.
 * @property {string} name - Name of the product.
 * @property {number} price - Price of the product.
 * @property {string} category - Category of the product.
 * @property {string} status - Product status ('pending', 'approved', 'rejected').
 * @property {Date} createdAt - Timestamp of product creation.
 */

/**
 * @typedef {Object} OrderItem
 * @property {string} productId
 * @property {string} name
 * @property {number} quantity
 * @property {number} price
 * @property {string} imageUrl
 * @property {string} sellerId
 */

/**
 * @typedef {Object} Order
 * @property {string} _id - Unique ID of the order.
 * @property {string} customerId - ID of the customer who placed the order.
 * @property {OrderItem[]} items - Array of products in the order.
 * @property {number} totalAmount - Total amount of the order.
 * @property {string} deliveryStatus - Current delivery status ('processing', 'shipped', 'out_for_delivery', 'delivered').
 * @property {string} sellerPayoutStatus - Status of payout for this order ('pending', 'paid').
 * @property {Date} orderDate - Timestamp of order creation.
 */

/**
 * SellerDashboardPage component serves as the main dashboard for sellers.
 * It displays their registered products (by status) and their orders.
 * It also provides links to register new products and view agreements.
 * Only accessible by users with 'seller' role.
 */
const SellerDashboardPage = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth(); // Get auth state

  const [tabValue, setTabValue] = useState(0); // State for main tabs (My Products, My Orders)
  const [productStatusTab, setProductStatusTab] = useState(0); // New state for product status sub-tabs
  const [products, setProducts] = useState([]); // Seller's products
  const [orders, setOrders] = useState([]);     // Seller's orders
  const [loading, setLoading] = useState(true); // Loading state for data fetching
  const [error, setError] = useState(null);     // Error state for data fetching or authorization
  const [dialogOpen, setDialogOpen] = useState(false); // State for general AlertDialog visibility
  const [dialogMessage, setDialogMessage] = useState(''); // Message for general AlertDialog
  const [actionAlert, setActionAlert] = useState({ open: false, message: '', severity: 'success' }); // For action feedback

  const [otpDialogOpen, setOtpDialogOpen] = useState(false); // State for OTP input dialog
  const [currentOrderIdForOtp, setCurrentOrderIdForOtp] = useState(null); // Order ID for which OTP is being verified
  const [otpInput, setOtpInput] = useState(''); // OTP input value

  // Filter products based on their status for display in product tabs
  const pendingProducts = products.filter(p => p.status === 'pending');
  const approvedProducts = products.filter(p => p.status === 'approved');
  const rejectedProducts = products.filter(p => p.status === 'rejected');

  /**
   * Fetches seller's products and orders from the backend.
   */
  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      if (user?._id) {
        // Fetch products specific to this seller
        const sellerProducts = await productService.getProductsBySeller(user._id);
        setProducts(sellerProducts);

        // Fetch orders where products from this seller are included
        const sellerOrders = await orderService.getOrdersForSeller(user._id);
        setOrders(sellerOrders);
      }
    } catch (err) {
      console.error('Failed to fetch seller dashboard data:', err);
      setError(err.response?.data?.message || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated) {
        navigate('/login', { state: { from: '/seller/dashboard' } });
      } else if (user?.role !== 'seller') {
        setError('You are not authorized to access this page. Only sellers can view their dashboard.');
        setTimeout(() => navigate('/'), 3000);
      } else {
        fetchData();
      }
    }
  }, [isAuthenticated, user, authLoading, navigate]);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
    // When switching main tabs, reset product status sub-tab to default (Pending)
    if (newValue === 0) { // If switching to "My Products" tab
      setProductStatusTab(0);
    }
  };

  const handleProductStatusTabChange = (event, newValue) => {
    setProductStatusTab(newValue); // Update the state for the inner tabs
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setError(null);
  };

  const handleCloseActionAlert = () => {
    setActionAlert({ ...actionAlert, open: false });
  };

  /**
   * Handles updating the delivery status of an order.
   * @param {string} orderId - The ID of the order.
   * @param {string} newStatus - The new delivery status.
   */
  const handleUpdateDeliveryStatus = async (orderId, newStatus) => {
    setLoading(true);
    try {
      await orderService.updateDeliveryStatus(orderId, newStatus);
      setActionAlert({ open: true, message: `Order ${orderId} status updated to ${newStatus}!`, severity: 'success' });
      fetchData(); // Refresh data
    } catch (err) {
      console.error('Error updating delivery status:', err);
      setActionAlert({ open: true, message: `Failed to update status: ${err.response?.data?.message || err.message}`, severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handles sending OTP for delivery confirmation.
   * @param {string} orderId - The ID of the order.
   */
  const handleSendOtp = async (orderId) => {
    setLoading(true);
    try {
      await orderService.sendDeliveryOtp(orderId);
      setActionAlert({ open: true, message: `OTP sent for Order ${orderId}!`, severity: 'success' });
      // Optionally open OTP verification dialog immediately for testing
      setCurrentOrderIdForOtp(orderId);
      setOtpDialogOpen(true);
    } catch (err) {
      console.error('Error sending OTP:', err);
      setActionAlert({ open: true, message: `Failed to send OTP: ${err.response?.data?.message || err.message}`, severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handles OTP verification.
   */
  const handleVerifyOtp = async () => {
    setLoading(true);
    try {
      await orderService.verifyDeliveryOtp(currentOrderIdForOtp, otpInput);
      setActionAlert({ open: true, message: `Order ${currentOrderIdForOtp} delivered and OTP verified!`, severity: 'success' });
      setOtpDialogOpen(false); // Close OTP dialog
      setOtpInput(''); // Clear OTP input
      setCurrentOrderIdForOtp(null);
      fetchData(); // Refresh data to show delivered status and potential payout status
    } catch (err) {
      console.error('Error verifying OTP:', err);
      setActionAlert({ open: true, message: `OTP verification failed: ${err.response?.data?.message || err.message}`, severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handles initiating payout for a delivered order.
   * @param {string} orderId - The ID of the order.
   */
  const handleInitiatePayout = async (orderId) => {
  setLoading(true);
  try {
    await orderService.initiatePayout(orderId);
    setActionAlert({ open: true, message: `Payout initiated for Order ${orderId}!`, severity: 'success' }); // <-- FIXED: closing quote
    fetchData(); // Refresh data
  } catch (err) {
    console.error('Error initiating payout:', err);
    setActionAlert({ open: true, message: `Failed to initiate payout: ${err.response?.data?.message || err.message}`, severity: 'error' });
  } finally {
    setLoading(false);
  }
};

  const handleCloseOtpDialog = () => {
    setOtpDialogOpen(false);
    setOtpInput('');
    setCurrentOrderIdForOtp(null);
  };


  if (authLoading || loading) {
    return <LoadingSpinner fullScreen message="Loading seller dashboard..." />;
  }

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
            <TableRow sx={{ backgroundColor: theme.palette.primary.light }}>
              <TableCell sx={{ color: theme.palette.text.primary }}>Product Name</TableCell>
              <TableCell sx={{ color: theme.palette.text.primary }}>Category</TableCell>
              <TableCell align="right" sx={{ color: theme.palette.text.primary }}>Price</TableCell>
              <TableCell sx={{ color: theme.palette.text.primary }}>Status</TableCell>
              <TableCell sx={{ color: theme.palette.text.primary }}>Date Registered</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {productsToDisplay.map((product) => (
              <TableRow key={product._id} sx={{ '&:nth-of-type(odd)': { backgroundColor: theme.palette.background.paper } }}>
                <TableCell sx={{ color: theme.palette.text.primary }}>{product.name}</TableCell>
                <TableCell sx={{ color: theme.palette.text.primary }}>{product.category}</TableCell>
                <TableCell align="right" sx={{ color: theme.palette.text.primary }}>${product.price.toFixed(2)}</TableCell>
                <TableCell>
                  <Typography variant="body2" color="warning.main">
                    Pending
                  </Typography>
                </TableCell>
                <TableCell sx={{ color: theme.palette.text.primary }}>{new Date(product.createdAt).toLocaleDateString()}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    )
  );

  const renderOrderTable = (ordersToDisplay) => (
    ordersToDisplay.length === 0 ? (
      <Typography variant="body1" color="text.secondary" sx={{ mt: 2 }}>
        No orders found for your products.
      </Typography>
    ) : (
      <TableContainer component={Paper} sx={{ borderRadius: theme.shape.borderRadius, mt: 2 }}>
        <Table aria-label="seller orders table">
          <TableHead>
            <TableRow sx={{ backgroundColor: theme.palette.primary.light }}>
              <TableCell sx={{ color: theme.palette.text.primary }}>Order ID</TableCell>
              <TableCell sx={{ color: theme.palette.text.primary }}>Customer ID</TableCell> {/* In real app, might be customer name */}
              <TableCell sx={{ color: theme.palette.text.primary }}>Total Amount</TableCell>
              <TableCell sx={{ color: theme.palette.text.primary }}>Delivery Status</TableCell>
              <TableCell sx={{ color: theme.palette.text.primary }}>Order Date</TableCell>
              <TableCell align="center" sx={{ color: theme.palette.text.primary }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {ordersToDisplay.map((order) => (
              <TableRow key={order._id} sx={{ '&:nth-of-type(odd)': { backgroundColor: theme.palette.background.paper } }}>
                <TableCell sx={{ color: theme.palette.text.primary }}>{order._id}</TableCell>
                <TableCell sx={{ color: theme.palette.text.secondary }}>{order.customerId}</TableCell>
                <TableCell sx={{ color: theme.palette.text.primary }}>${order.totalAmount.toFixed(2)}</TableCell>
                <TableCell>
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: 'bold',
                      color:
                        order.deliveryStatus === 'delivered' ? theme.palette.success.main :
                        order.deliveryStatus === 'out_for_delivery' ? theme.palette.info.main :
                        order.deliveryStatus === 'shipped' ? theme.palette.warning.main :
                        theme.palette.text.secondary,
                    }}
                  >
                    {order.deliveryStatus.replace(/_/g, ' ').toUpperCase()}
                  </Typography>
                </TableCell>
                <TableCell sx={{ color: theme.palette.text.primary }}>{new Date(order.orderDate).toLocaleDateString()}</TableCell>
                <TableCell align="center">
                  {order.deliveryStatus !== 'delivered' && order.deliveryStatus !== 'cancelled' && (
                    <Button
                      variant="outlined"
                      color="secondary"
                      size="small"
                      startIcon={<DeliveryDiningIcon />}
                      onClick={() => handleUpdateDeliveryStatus(order._id, 'out_for_delivery')} // Example: Set to out for delivery
                      sx={{ borderRadius: theme.shape.borderRadius, mr: 1 }}
                    >
                      Out for Delivery
                    </Button>
                  )}
                  {order.deliveryStatus === 'out_for_delivery' && (
                    <Button
                      variant="contained"
                      color="secondary"
                      size="small"
                      startIcon={<SendIcon />}
                      onClick={() => handleSendOtp(order._id)}
                      sx={{ borderRadius: theme.shape.borderRadius, mr: 1 }}
                    >
                      Send OTP
                    </Button>
                  )}
                  {order.deliveryStatus === 'delivered' && order.sellerPayoutStatus === 'pending' && (
                    <Button
                      variant="contained"
                      color="success"
                      size="small"
                      startIcon={<MonetizationOnIcon />}
                      onClick={() => handleInitiatePayout(order._id)}
                      sx={{ borderRadius: theme.shape.borderRadius }}
                    >
                      Initiate Payout
                    </Button>
                  )}
                  {order.sellerPayoutStatus === 'paid' && (
                    <Typography variant="body2" color="success.main" sx={{ fontWeight: 'bold' }}>
                      Payout Paid
                    </Typography>
                  )}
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
      <Typography variant="h4" component="h1" gutterBottom sx={{ color: theme.palette.text.primary, fontWeight: 'bold' }}>
        Seller Dashboard
      </Typography>
      <Typography variant="h6" color="text.secondary" gutterBottom>
        Welcome, {user?.name || 'Seller'}! Here you can manage your products and orders.
      </Typography>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={4}>
          <Paper elevation={3} sx={{ p: 2, textAlign: 'center', borderRadius: theme.shape.borderRadius, backgroundColor: theme.palette.info.light }}>
            <Typography variant="h6" color={theme.palette.secondary.main}>Total Products</Typography>
            <Typography variant="h4" sx={{ fontWeight: 'bold', color: theme.palette.text.primary }}>{products.length}</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <Paper elevation={3} sx={{ p: 2, textAlign: 'center', borderRadius: theme.shape.borderRadius, backgroundColor: theme.palette.success.light }}>
            <Typography variant="h6" color={theme.palette.secondary.main}>Approved Products</Typography>
            <Typography variant="h4" sx={{ fontWeight: 'bold', color: theme.palette.text.primary }}>{approvedProducts.length}</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <Paper elevation={3} sx={{ p: 2, textAlign: 'center', borderRadius: theme.shape.borderRadius, backgroundColor: theme.palette.warning.light }}>
            <Typography variant="h6" color={theme.palette.secondary.main}>Pending Products</Typography>
            <Typography variant="h4" sx={{ fontWeight: 'bold', color: theme.palette.text.primary }}>{pendingProducts.length}</Typography>
          </Paper>
        </Grid>
      </Grid>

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
        <Button
          variant="outlined"
          color="primary"
          startIcon={<ListAltIcon />}
          component={RouterLink}
          to="/seller/agreements"
          sx={{ borderRadius: theme.shape.borderRadius, py: 1 }}
        >
          View Seller Agreements
        </Button>
      </Box>

      <Paper elevation={3} sx={{ p: 3, borderRadius: theme.shape.borderRadius }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          aria-label="seller dashboard tabs"
          variant="fullWidth"
          indicatorColor="secondary"
          textColor="secondary"
          sx={{ mb: 3 }}
        >
          <Tab label="My Products" />
          <Tab label="My Orders" />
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

        {/* My Products Tab */}
        {tabValue === 0 && (
          <Box>
            <Typography variant="h5" gutterBottom sx={{ color: theme.palette.secondary.main }}> {/* Already secondary.main */}
              My Products
            </Typography>
            <Tabs
              value={
                // This logic needs to be simplified to just use productStatusTab
                // products.filter(p => p.status === 'pending').length > 0 ? 0 :
                // products.filter(p => p.status === 'approved').length > 0 ? 1 :
                // products.filter(p => p.status === 'rejected').length > 0 ? 2 : 0
                productStatusTab // Use the dedicated state variable for sub-tabs
              }
              onChange={handleProductStatusTabChange} // Use the dedicated handler for sub-tabs
              aria-label="product status tabs"
              variant="scrollable"
              scrollButtons="auto"
              indicatorColor="secondary" // Ensure indicator is yellow
              textColor="secondary" // Ensure text is yellow
              sx={{ mb: 2 }}
            >
              <Tab label={`Pending (${pendingProducts.length})`} />
              <Tab label={`Approved (${approvedProducts.length})`} />
              <Tab label={`Rejected (${rejectedProducts.length})`} />
            </Tabs>

            {/* Display products based on sub-tab selection */}
            {productStatusTab === 0 && renderProductTable(pendingProducts)}
            {productStatusTab === 1 && renderProductTable(approvedProducts)}
            {productStatusTab === 2 && renderProductTable(rejectedProducts)}
            {
              // If no products in any category, show a general message
              products.length === 0 && (
                <Typography variant="body1" color="text.secondary" sx={{ mt: 2 }}>
                  No products to display.
                </Typography>
              )
            }
          </Box>
        )}

        {/* My Orders Tab */}
        {tabValue === 1 && (
          <Box>
            <Typography variant="h5" gutterBottom sx={{ color: theme.palette.secondary.main }}> {/* Already secondary.main */}
              My Orders
            </Typography>
            {orders.length === 0 ? (
              <Typography variant="body1" color="text.secondary">
                No orders found for your products.
              </Typography>
            ) : (
              <TableContainer component={Paper} sx={{ borderRadius: theme.shape.borderRadius, mt: 2 }}>
                <Table aria-label="seller orders table">
                  <TableHead>
                    <TableRow sx={{ backgroundColor: theme.palette.primary.light }}>
                      <TableCell sx={{ color: theme.palette.text.primary }}>Order ID</TableCell>
                      <TableCell sx={{ color: theme.palette.text.primary }}>Customer ID</TableCell> {/* In real app, might be customer name */}
                      <TableCell sx={{ color: theme.palette.text.primary }}>Total Amount</TableCell>
                      <TableCell sx={{ color: theme.palette.text.primary }}>Delivery Status</TableCell>
                      <TableCell sx={{ color: theme.palette.text.primary }}>Order Date</TableCell>
                      <TableCell align="center" sx={{ color: theme.palette.text.primary }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {orders.map((order) => (
                      <TableRow key={order._id} sx={{ '&:nth-of-type(odd)': { backgroundColor: theme.palette.background.paper } }}>
                        <TableCell sx={{ color: theme.palette.text.primary }}>{order._id}</TableCell>
                        <TableCell sx={{ color: theme.palette.text.secondary }}>{order.customerId}</TableCell>
                        <TableCell sx={{ color: theme.palette.text.primary }}>${order.totalAmount.toFixed(2)}</TableCell>
                        <TableCell>
                          <Typography
                            variant="body2"
                            sx={{
                              fontWeight: 'bold',
                              color:
                                order.deliveryStatus === 'delivered' ? theme.palette.success.main :
                                order.deliveryStatus === 'out_for_delivery' ? theme.palette.info.main :
                                order.deliveryStatus === 'shipped' ? theme.palette.warning.main :
                                theme.palette.text.secondary,
                            }}
                          >
                            {order.deliveryStatus.replace(/_/g, ' ').toUpperCase()}
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ color: theme.palette.text.primary }}>{new Date(order.orderDate).toLocaleDateString()}</TableCell>
                        <TableCell align="center">
                          {order.deliveryStatus !== 'delivered' && order.deliveryStatus !== 'cancelled' && (
                            <Button
                              variant="outlined"
                              color="secondary"
                              size="small"
                              startIcon={<DeliveryDiningIcon />}
                              onClick={() => handleUpdateDeliveryStatus(order._id, 'out_for_delivery')} // Example: Set to out for delivery
                              sx={{ borderRadius: theme.shape.borderRadius, mr: 1 }}
                            >
                              Out for Delivery
                            </Button>
                          )}
                          {order.deliveryStatus === 'out_for_delivery' && (
                            <Button
                              variant="contained"
                              color="secondary"
                              size="small"
                              startIcon={<SendIcon />}
                              onClick={() => handleSendOtp(order._id)}
                              sx={{ borderRadius: theme.shape.borderRadius, mr: 1 }}
                            >
                              Send OTP
                            </Button>
                          )}
                          {order.deliveryStatus === 'delivered' && order.sellerPayoutStatus === 'pending' && (
                            <Button
                              variant="contained"
                              color="success"
                              size="small"
                              startIcon={<MonetizationOnIcon />}
                              onClick={() => handleInitiatePayout(order._id)}
                              sx={{ borderRadius: theme.shape.borderRadius }}
                            >
                              Initiate Payout
                            </Button>
                          )}
                          {order.sellerPayoutStatus === 'paid' && (
                            <Typography variant="body2" color="success.main" sx={{ fontWeight: 'bold' }}>
                              Payout Paid
                            </Typography>
                          )}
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

      {/* General Error Dialog */}
      <AlertDialog
        open={dialogOpen}
        title="Dashboard Error"
        message={dialogMessage || error}
        confirmText="OK"
        onConfirm={handleDialogClose}
        onCancel={handleDialogClose}
        showCancelButton={false}
      />
      {/* OTP Verification Dialog */}
      <Dialog
        open={otpDialogOpen}
        onClose={handleCloseOtpDialog}
        maxWidth="xs"
        fullWidth
        sx={{
          '& .MuiDialog-paper': {
            borderRadius: theme.shape.borderRadius,
            backgroundColor: theme.palette.background.paper,
            color: theme.palette.text.primary,
          },
        }}
      >
        <DialogTitle sx={{ m: 0, p: 2, color: theme.palette.text.primary }}>
          Enter OTP for Order: {currentOrderIdForOtp?.substring(currentOrderIdForOtp.length - 6)}
          <IconButton
            aria-label="close"
            onClick={handleCloseOtpDialog}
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
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Please enter the OTP sent to the customer for delivery confirmation.
          </Typography>
          <TextField
            fullWidth
            label="OTP"
            variant="outlined"
            size="medium"
            value={otpInput}
            onChange={(e) => setOtpInput(e.target.value)}
            inputProps={{ maxLength: 6 }} // Assuming 6-digit OTP
            sx={{
              borderRadius: theme.shape.borderRadius,
              '& .MuiOutlinedInput-root': {
                borderRadius: theme.shape.borderRadius,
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
              '& .MuiInputLabel-root': {
                color: theme.palette.text.secondary,
              },
              '& .MuiInputLabel-root.Mui-focused': {
                color: theme.palette.secondary.main,
              },
              '& .MuiInputBase-input': {
                color: theme.palette.text.primary,
              },
            }}
          />
        </DialogContent>
        <DialogActions sx={{ backgroundColor: theme.palette.background.paper }}>
          <Button
            onClick={handleVerifyOtp}
            variant="contained"
            color="secondary"
            disabled={otpInput.length !== 6} // Enable only if OTP is 6 digits
            startIcon={<VerifiedUserIcon />}
            sx={{ borderRadius: theme.shape.borderRadius }}
          >
            Verify OTP
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default SellerDashboardPage;
