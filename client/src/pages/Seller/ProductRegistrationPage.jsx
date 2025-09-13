// client/src/pages/Seller/ProductRegistrationPage.jsx

import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Container,
  Paper,
  TextField,
  Button,
  Grid,
  MenuItem,
  CircularProgress,
  useTheme,
  Alert,
  AlertTitle,
  InputLabel, // Added InputLabel for file input
} from '@mui/material';
import PublishIcon from '@mui/icons-material/Publish';
import CloudUploadIcon from '@mui/icons-material/CloudUpload'; // Icon for upload
import { useNavigate } from 'react-router-dom';

import { useAuth } from '../../contexts/AuthContext';
import useForm from '../../hooks/useForm';
import productService from '../../services/productService';
import LoadingSpinner from '../../components/Common/LoadingSpinner';
import AlertDialog from '../../components/Common/AlertDialog';

/**
 * ProductRegistrationPage component allows sellers to register new products.
 * Products submitted here will have a 'pending' status and require admin approval.
 * It now supports direct image upload instead of a URL.
 * Only accessible by users with 'seller' role.
 */
const ProductRegistrationPage = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();

  const [registrationSuccess, setRegistrationSuccess] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMessage, setDialogMessage] = useState('');
  const [selectedFile, setSelectedFile] = useState(null); // State for the selected file
  const [imagePreview, setImagePreview] = useState(null); // State for image preview

  // Initial values for the product registration form
  const initialProductValues = {
    name: '',
    description: '',
    price: '',
    category: '',
    // imageUrl is no longer a form field, it will be derived from file upload
  };

  // Validation function for the product registration form
  const validateProduct = (values) => {
    const errors = {};
    if (!values.name) errors.name = 'Product Name is required';
    if (!values.description) errors.description = 'Description is required';
    if (!values.price) errors.price = 'Price is required';
    else if (isNaN(values.price) || Number(values.price) <= 0) errors.price = 'Price must be a positive number';
    if (!values.category) errors.category = 'Category is required';
    // No validation for imageUrl field as it's now a file input
    return errors;
  };

  // Use the custom useForm hook for product registration
  const {
    values: productValues,
    errors: productErrors,
    handleChange: handleProductChange,
    handleSubmit: handleProductSubmit,
    clearForm,
    isSubmitting,
  }
    = useForm(initialProductValues, validateProduct);

  // Redirect if auth state is loaded and user is not a seller
  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated) {
        navigate('/login', { state: { from: '/seller/register-product' } });
      } else if (user?.role !== 'seller') {
        setSubmitError('You are not authorized to register products. Only sellers can access this page.');
        setDialogOpen(true);
        setTimeout(() => navigate('/'), 3000);
      }
    }
  }, [isAuthenticated, user, authLoading, navigate]);

  // Handle file selection
  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      // Create a preview URL for the image
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    } else {
      setSelectedFile(null);
      setImagePreview(null);
    }
  };

  /**
   * Handles the submission of the product registration form.
   * This function is called by useForm's handleSubmit if validation passes.
   * @param {Object} validatedValues - The form values after validation.
   */
  const onSubmit = async (validatedValues) => {
    setSubmitError(null);
    if (!selectedFile) {
      setSubmitError('Please upload a product image.');
      setDialogOpen(true);
      return;
    }

    try {
      // Create FormData to send file and other fields
      const formData = new FormData();
      formData.append('name', validatedValues.name);
      formData.append('description', validatedValues.description);
      formData.append('price', Number(validatedValues.price));
      formData.append('category', validatedValues.category);
      formData.append('productImage', selectedFile); // Append the selected file

      await productService.registerProduct(formData); // Send FormData to service
      setRegistrationSuccess(true);
      setDialogMessage('Product registered successfully! It is now pending admin approval.');
      setDialogOpen(true);
      clearForm(); // Clear the form after successful submission
      setSelectedFile(null); // Clear selected file
      setImagePreview(null); // Clear image preview
    } catch (err) {
      console.error('Product registration error:', err);
      setSubmitError(err.response?.data?.message || 'Failed to register product. Please try again.');
      setDialogMessage(err.response?.data?.message || 'Failed to register product. Please try again.');
      setDialogOpen(true);
    }
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setSubmitError(null);
    setRegistrationSuccess(false);
  };

  // Show loading spinner while authentication state is being checked
  if (authLoading) {
    return <LoadingSpinner fullScreen message="Checking authorization..." />;
  }

  if (!isAuthenticated || user?.role !== 'seller') {
    return (
      <Container maxWidth="md" sx={{ mt: 5, textAlign: 'center' }}>
        <Typography variant="h6" color="text.secondary">
          {submitError || 'Access Denied. Redirecting...'}
        </Typography>
        {submitError && <CircularProgress sx={{ mt: 2 }} />}
        <AlertDialog
          open={dialogOpen}
          title="Authorization Error"
          message={dialogMessage || submitError}
          confirmText="OK"
          onConfirm={handleDialogClose}
          onCancel={handleDialogClose}
          showCancelButton={false}
        />
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom sx={{ color: theme.palette.text.primary, fontWeight: 'bold' }}>
        Register New Product
      </Typography>

      <Paper elevation={3} sx={{ p: 4, borderRadius: theme.shape.borderRadius }}>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          Fill in the details below to register your product. It will be reviewed by an administrator
          before being listed on the website.
        </Typography>
        <form onSubmit={(e) => handleProductSubmit(e, onSubmit)}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Product Name"
                name="name"
                value={productValues.name}
                onChange={handleProductChange}
                error={!!productErrors.name}
                helperText={productErrors.name}
                variant="outlined"
                size="medium"
                sx={{ borderRadius: theme.shape.borderRadius }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description"
                name="description"
                value={productValues.description}
                onChange={handleProductChange}
                error={!!productErrors.description}
                helperText={productErrors.description}
                variant="outlined"
                multiline
                rows={4}
                size="medium"
                sx={{ borderRadius: theme.shape.borderRadius }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Price"
                name="price"
                type="number"
                value={productValues.price}
                onChange={handleProductChange}
                error={!!productErrors.price}
                helperText={productErrors.price}
                variant="outlined"
                size="medium"
                inputProps={{ step: "0.01", min: "0" }}
                sx={{ borderRadius: theme.shape.borderRadius }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                select
                label="Category"
                name="category"
                value={productValues.category}
                onChange={handleProductChange}
                error={!!productErrors.category}
                helperText={productErrors.category}
                variant="outlined"
                size="medium"
                sx={{ borderRadius: theme.shape.borderRadius }}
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
              <InputLabel htmlFor="product-image-upload" sx={{ mb: 1, color: theme.palette.text.secondary }}>
                Product Image
              </InputLabel>
              <Button
                variant="outlined"
                component="label" // Make the button act as a label for the input
                fullWidth
                startIcon={<CloudUploadIcon />}
                sx={{
                  borderRadius: theme.shape.borderRadius,
                  py: 1.5,
                  borderColor: theme.palette.secondary.main,
                  color: theme.palette.secondary.main,
                  '&:hover': {
                    backgroundColor: 'rgba(255, 215, 0, 0.08)',
                    borderColor: theme.palette.secondary.dark,
                  },
                }}
              >
                {selectedFile ? selectedFile.name : 'Upload Image'}
                <input
                  id="product-image-upload"
                  type="file"
                  hidden // Hide the default file input
                  onChange={handleFileChange}
                  accept="image/*" // Accept only image files
                />
              </Button>
              {imagePreview && (
                <Box sx={{ mt: 2, textAlign: 'center' }}>
                  <img src={imagePreview} alt="Product Preview" style={{ maxWidth: '200px', maxHeight: '200px', borderRadius: theme.shape.borderRadius, border: `1px solid ${theme.palette.divider}` }} />
                </Box>
              )}
              {submitError && submitError.includes('image') && ( // Display error if image is missing
                <Typography variant="caption" color="error" sx={{ ml: 2, mt: 0.5 }}>
                  {submitError}
                </Typography>
              )}
            </Grid>
            <Grid item xs={12}>
              <Button
                type="submit"
                variant="contained"
                color="primary"
                fullWidth
                size="large"
                startIcon={isSubmitting ? <CircularProgress size={20} color="inherit" /> : <PublishIcon />}
                disabled={isSubmitting || !selectedFile} // Disable if no file selected
                sx={{ borderRadius: theme.shape.borderRadius, py: 1.5 }}
              >
                {isSubmitting ? 'Registering Product...' : 'Register Product'}
              </Button>
            </Grid>
          </Grid>
        </form>
      </Paper>

      {/* Submission Feedback Dialog */}
      <AlertDialog
        open={dialogOpen}
        title={registrationSuccess ? "Registration Successful" : "Registration Failed"}
        message={dialogMessage}
        confirmText="OK"
        onConfirm={handleDialogClose}
        onCancel={handleDialogClose}
        showCancelButton={false}
      />
    </Container>
  );
};

export default ProductRegistrationPage;
