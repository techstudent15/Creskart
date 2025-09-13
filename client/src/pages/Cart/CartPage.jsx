// client/src/pages/Cart/CartPage.jsx

import React from 'react';
import {
  Box,
  Typography,
  Container,
  Paper,
  Button,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Divider,
  Grid,
  useTheme,
  CardMedia,
  TextField,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import ShoppingCartCheckoutIcon from '@mui/icons-material/ShoppingCartCheckout';
import { Link as RouterLink } from 'react-router-dom';

import { useCart } from '../../contexts/CartContext';
import { formatPrice } from '../../utils/helper';
import { API_BASE_URL } from '../../utils/constants';

/**
 * CartPage component displays the user's shopping cart.
 * It allows users to view, update quantities, remove items, and proceed to checkout.
 * Uses Material-UI for a responsive and visually appealing layout.
 */
const CartPage = () => {
  const theme = useTheme();
  const { cartItems, cartTotal, updateQuantity, removeFromCart, clearCart } = useCart();

  /**
   * Handles incrementing the quantity of a product in the cart.
   * @param {string} productId - The ID of the product.
   * @param {number} currentQuantity - The current quantity of the product.
   */
  const handleIncrementQuantity = (productId, currentQuantity) => {
    updateQuantity(productId, currentQuantity + 1);
  };

  /**
   * Handles decrementing the quantity of a product in the cart.
   * @param {string} productId - The ID of the product.
   * @param {number} currentQuantity - The current quantity of the product.
   */
  const handleDecrementQuantity = (productId, currentQuantity) => {
    updateQuantity(productId, currentQuantity - 1); // updateQuantity handles removal if quantity <= 0
  };

  /**
   * Handles direct input change for product quantity.
   * @param {string} productId - The ID of the product.
   * @param {React.ChangeEvent<HTMLInputElement>} event - The change event from the TextField.
   */
  const handleQuantityInputChange = (productId, event) => {
    const value = parseInt(event.target.value, 10);
    // Ensure value is a number and non-negative
    if (!isNaN(value) && value >= 0) {
      updateQuantity(productId, value);
    } else if (event.target.value === '') {
      // Allow empty string temporarily for user input, but treat as 0 for logic
      updateQuantity(productId, 0);
    }
  };

  // Placeholder image if product.imageUrl is not provided or fails to load
  const placeholderImageUrl = `https://placehold.co/100x100/${theme.palette.background.paper.substring(1)}/${theme.palette.text.primary.substring(1)}?text=No+Image`;

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom sx={{ color: theme.palette.text.primary, fontWeight: 'bold' }}>
        Your Shopping Cart
      </Typography>

      {cartItems.length === 0 ? (
        <Paper elevation={3} sx={{ p: 3, textAlign: 'center', borderRadius: theme.shape.borderRadius }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            Your cart is empty!
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
            Looks like you haven't added anything to your cart yet. Start shopping now!
          </Typography>
          <Button
            variant="contained"
            color="primary"
            component={RouterLink}
            to="/products"
            startIcon={<ShoppingCartCheckoutIcon />}
            sx={{ borderRadius: theme.shape.borderRadius }}
          >
            Browse Products
          </Button>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {/* Cart Items List */}
          <Grid item xs={12} md={8}>
            <Paper elevation={3} sx={{ p: 2, borderRadius: theme.shape.borderRadius }}>
              <List>
                {cartItems.map((item) => (
                  <React.Fragment key={item._id}>
                    <ListItem alignItems="flex-start" sx={{ py: 2, display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: { xs: 'center', sm: 'flex-start' } }}> {/* Adjusted for responsiveness */}
                      <CardMedia
                        component="img"
                        sx={{ width: 80, height: 80, borderRadius: theme.shape.borderRadius, mr: { xs: 0, sm: 2 }, mb: { xs: 2, sm: 0 }, objectFit: 'cover' }}
                        image={item.imageUrl ? `${API_BASE_URL.replace('/api', '')}${item.imageUrl}` : placeholderImageUrl}
                        alt={item.name}
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = placeholderImageUrl;
                        }}
                      />
                      <ListItemText
                        primary={
                          <Typography
                            component={RouterLink}
                            to={`/products/${item._id}`}
                            sx={{
                              fontWeight: 'bold',
                              color: theme.palette.text.primary,
                              textDecoration: 'none',
                              '&:hover': {
                                textDecoration: 'underline',
                              },
                            }}
                          >
                            {item.name}
                          </Typography>
                        }
                        secondary={
                          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: { xs: 'center', sm: 'flex-start' } }}> {/* Ensure secondary content stacks */}
                            <Typography variant="body2" color="text.secondary">
                              Price: {formatPrice(item.price)}
                            </Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                               <IconButton
                                size="small"
                                onClick={() => handleDecrementQuantity(item._id, item.quantity)}
                                disabled={item.quantity <= 1}
                                sx={{ borderRadius: '50%', border: `1px solid ${theme.palette.divider}`, color: theme.palette.text.secondary }}
                              >
                                <RemoveIcon fontSize="small" />
                              </IconButton>
                              <TextField
                                variant="outlined"
                                size="small"
                                value={item.quantity}
                                onChange={(e) => handleQuantityInputChange(item._id, e)}
                                sx={{ width: 60, mx: 1, '& input': { textAlign: 'center' }, color: theme.palette.text.primary }} // Ensure input text color
                                inputProps={{ min: 1, type: 'number' }}
                              />
                              <IconButton
                                size="small"
                                onClick={() => handleIncrementQuantity(item._id, item.quantity)}
                                sx={{ borderRadius: '50%', border: `1px solid ${theme.palette.divider}`, color: theme.palette.text.secondary }}
                              >
                                <AddIcon fontSize="small" />
                              </IconButton>
                            </Box>
                          </Box>
                        }
                        sx={{ flexGrow: 1, my: { xs: 1, sm: 0 }, textAlign: { xs: 'center', sm: 'left' } }} // Allow text to grow and center on mobile
                      />
                      <ListItemSecondaryAction sx={{ position: { xs: 'relative', sm: 'static' }, transform: { xs: 'none', sm: 'translateX(0)' }, right: { xs: 'auto', sm: 0 }, mt: { xs: 2, sm: 0 }, display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: 'center', gap: { xs: 1, sm: 0 } }}> {/* Adjust for responsiveness */}
                        <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mr: { xs: 0, sm: 2 }, color: theme.palette.text.primary }}>
                          {formatPrice(item.price * item.quantity)}
                        </Typography>
                        <IconButton edge="end" aria-label="delete" onClick={() => removeFromCart(item._id)}>
                          <DeleteIcon color="error" />
                        </IconButton>
                      </ListItemSecondaryAction>
                    </ListItem>
                    <Divider variant="inset" component="li" sx={{ borderColor: theme.palette.divider }} />
                  </React.Fragment>
                ))}
              </List>
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2, pr: 2 }}>
                <Button
                  variant="outlined"
                  color="error"
                  onClick={clearCart}
                  sx={{ borderRadius: theme.shape.borderRadius }}
                >
                  Clear Cart
                </Button>
              </Box>
            </Paper>
          </Grid>

          {/* Cart Summary */}
          <Grid item xs={12} md={4}>
            <Paper elevation={3} sx={{ p: 3, borderRadius: theme.shape.borderRadius }}>
              <Typography variant="h6" gutterBottom sx={{ color: theme.palette.text.primary }}>
                Order Summary
              </Typography>
              <Divider sx={{ mb: 2, borderColor: theme.palette.divider }} />
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body1" color="text.primary">Total Items:</Typography>
                <Typography variant="body1" sx={{ fontWeight: 'bold', color: theme.palette.text.primary }}>{cartItems.length}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="h5" color="text.primary">Cart Total:</Typography>
                <Typography variant="h5" sx={{ fontWeight: 'bold', color: theme.palette.secondary.main }}>
                  {formatPrice(cartTotal)}
                </Typography>
              </Box>
              <Button
                variant="contained"
                color="primary"
                fullWidth
                component={RouterLink}
                to="/checkout"
                endIcon={<ShoppingCartCheckoutIcon />}
                sx={{ borderRadius: theme.shape.borderRadius, py: 1.5 }}
              >
                Proceed to Checkout
              </Button>
            </Paper>
          </Grid>
        </Grid>
      )}
    </Container>
  );
};

export default CartPage;
