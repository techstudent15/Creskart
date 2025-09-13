// client/src/components/Common/LoadingSpinner.jsx

import React from 'react';
import {
  Box,
  CircularProgress,
  Typography,
  useTheme,
} from '@mui/material';

/**
 * @typedef {Object} LoadingSpinnerProps
 * @property {boolean} [fullScreen=false] - If true, the spinner will cover the entire screen.
 * @property {string} [message='Loading...'] - The message to display below the spinner.
 * @property {number} [size=60] - The size of the CircularProgress component in pixels.
 * @property {number} [thickness=5] - The thickness of the CircularProgress circle.
 */

/**
 * LoadingSpinner component displays a Material-UI CircularProgress indicator
 * with an optional message. It can be displayed inline or as a full-screen overlay.
 *
 * @param {LoadingSpinnerProps} props - The props for the component.
 */
const LoadingSpinner = ({ fullScreen = false, message = 'Loading...', size = 60, thickness = 5 }) => {
  const theme = useTheme(); // Access the Material-UI theme for consistent styling

  // Conditional styling for full screen overlay
  const fullScreenStyles = fullScreen
    ? {
        position: 'fixed', // Fixed position to cover the entire viewport
        top: 0,
        left: 0,
        width: '100vw', // Full viewport width
        height: '100vh', // Full viewport height
        backgroundColor: 'rgba(255, 255, 255, 0.8)', // Semi-transparent white background
        zIndex: 9999, // High z-index to ensure it's on top of other content
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
      }
    : {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: theme.spacing(4), // Padding for inline usage
      };

  return (
    <Box sx={fullScreenStyles}>
      <CircularProgress
        size={size}
        thickness={thickness}
        sx={{
          color: theme.palette.primary.main, // Use primary color for the spinner
          mb: theme.spacing(2), // Margin bottom for spacing between spinner and message
        }}
      />
      <Typography variant="h6" color="text.secondary">
        {message}
      </Typography>
    </Box>
  );
};

export default LoadingSpinner;
