// client/src/components/ProductCard/ProductCard.jsx

import React from 'react';
import {
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Typography,
  Button,
  Box,
  useTheme,
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { API_BASE_URL } from '../../utils/constants'; // Import API_BASE_URL
import { formatPrice } from '../../utils/helper'; // Import formatPrice

/**
 * @typedef {Object} ProductCardProps
 * @property {Object} product - The product object to display.
 * @property {string} product._id - The unique ID of the product.
 * @property {string} product.name - The name of the product.
 * @property {string} product.description - A brief description of the product.
 * @property {number} product.price - The price of the product.
 * @property {string} product.imageUrl - The URL of the product image (e.g., /uploads/image.jpg).
 * @property {string} product.category - The category of the product.
 * @property {() => void} [onAddToCart] - Optional callback function for adding to cart.
 */

/**
 * ProductCard component displays a single product's information in a card format.
 * It's designed to be used in product listings.
 * Uses Material-UI for styling and layout.
 *
 * @param {ProductCardProps} props - The props for the component.
 */
const ProductCard = ({ product, onAddToCart }) => {
  const theme = useTheme(); // Access the Material-UI theme for consistent styling

  // Construct the full image URL by prepending the backend API base URL
  // API_BASE_URL is 'http://localhost:5000/api', so replace '/api' to get 'http://localhost:5000'
  const fullImageUrl = product.imageUrl ? `${API_BASE_URL.replace('/api', '')}${product.imageUrl}` : '';

  // Placeholder image if product.imageUrl is not provided or fails to load
  // Changed placeholder background to dark grey and text to white for better contrast
  const placeholderImageUrl = `https://placehold.co/400x300/${theme.palette.background.paper.substring(1)}/${theme.palette.text.primary.substring(1)}?text=No+Image`;


  return (
    <Card
      sx={{
        maxWidth: 345, // Max width of the card
        margin: theme.spacing(2), // Margin around the card
        borderRadius: theme.shape.borderRadius, // Apply rounded corners
        boxShadow: theme.shadows[3], // Deeper shadow for elevation
        display: 'flex',
        flexDirection: 'column',
        transition: 'transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out', // Smooth transition for hover effects
        '&:hover': {
          transform: 'translateY(-5px)', // Lift effect on hover
          boxShadow: theme.shadows[6], // More pronounced shadow on hover
        },
        backgroundColor: theme.palette.background.paper, // Ensure card background is dark
        color: theme.palette.text.primary, // Ensure text on card is white
      }}
    >
      <CardMedia
        component="img"
        height="190" // Fixed height for the image
        image={fullImageUrl || placeholderImageUrl} // Use full image URL or placeholder
        alt={product.name}
        onError={(e) => {
          // Fallback if the image fails to load
          e.target.onerror = null; // Prevent infinite loop
          e.target.src = placeholderImageUrl;
        }}
        sx={{
          objectFit: 'cover', // Ensure image covers the area
          borderTopLeftRadius: theme.shape.borderRadius, // Rounded top corners for media
          borderTopRightRadius: theme.shape.borderRadius,
        }}
      />
      <CardContent sx={{ flexGrow: 1 }}> {/* Allows content to expand */}
        <Typography gutterBottom variant="h6" component="div" sx={{ fontWeight: 'bold', color: theme.palette.text.primary }}>
          {product.name}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          {product.description.substring(0, 100)}{product.description.length > 100 ? '...' : ''} {/* Truncate description */}
        </Typography>
        <Typography variant="h5" color="secondary" sx={{ fontWeight: 'bold' }}> {/* Price color to yellow */}
          {formatPrice(product.price)} {/* Use formatPrice helper */}
        </Typography>
      </CardContent>
      <CardActions sx={{ justifyContent: 'space-between', p: theme.spacing(2) }}>
        <Button
          size="small"
          component={RouterLink}
          to={`/products/${product._id}`} // Link to product detail page
          sx={{
            color: theme.palette.secondary.main, // Yellow text
            '&:hover': {
              backgroundColor: 'rgba(255, 215, 0, 0.08)', // Light yellow hover effect
              color: theme.palette.secondary.main,
            },
            borderRadius: theme.shape.borderRadius,
          }}
        >
          View Details
        </Button>
        {onAddToCart && (
          <Button
            size="small"
            variant="contained"
            onClick={() => onAddToCart(product)}
            color="primary" // This will make the button yellow due to theme variants
            sx={{
              borderRadius: theme.shape.borderRadius,
            }}
          >
            Add to Cart
          </Button>
        )}
      </CardActions>
    </Card>
  );
};

export default ProductCard;
