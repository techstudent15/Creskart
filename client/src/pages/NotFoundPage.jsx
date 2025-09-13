// client/src/pages/NotFoundPage.jsx

import React from 'react';
import {
  Box,
  Typography,
  Container,
  Button,
  Paper,
  useTheme,
} from '@mui/material';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import HomeIcon from '@mui/icons-material/Home';
import { Link as RouterLink } from 'react-router-dom';

/**
 * NotFoundPage component displays a 404 error message when a page is not found.
 * It provides a friendly message and a button to navigate back to the homepage.
 * Uses Material-UI for styling and layout.
 */
const NotFoundPage = () => {
  const theme = useTheme();

  return (
    <Container maxWidth="sm" sx={{ mt: 8, mb: 4 }}>
      <Paper elevation={3} sx={{ p: 4, borderRadius: theme.shape.borderRadius, textAlign: 'center' }}>
        <ErrorOutlineIcon sx={{ fontSize: 80, color: theme.palette.error.main, mb: 2 }} />
        <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold', color: theme.palette.primary.dark }}>
          404 - Page Not Found
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          Oops! The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
        </Typography>
        <Button
          variant="contained"
          color="primary"
          size="large"
          component={RouterLink}
          to="/"
          startIcon={<HomeIcon />}
          sx={{ borderRadius: theme.shape.borderRadius, py: 1.5, px: 3 }}
        >
          Go to Homepage
        </Button>
      </Paper>
    </Container>
  );
};

export default NotFoundPage;
