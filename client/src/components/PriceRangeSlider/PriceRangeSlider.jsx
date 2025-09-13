// client/src/components/Common/PriceRangeSlider/PriceRangeSlider.jsx

import React, { useState, useEffect } from 'react';
import {
  Box,
  Slider,
  Typography,
  InputAdornment,
  TextField,
  useTheme,
} from '@mui/material';

/**
 * @typedef {Object} PriceRangeSliderProps
 * @property {number[]} initialRange - The initial selected price range [min, max].
 * @property {number} minPrice - The minimum possible price for the slider.
 * @property {number} maxPrice - The maximum possible price for the slider.
 * @property {(newRange: number[]) => void} onRangeChange - Callback function when the slider value changes.
 * @property {(finalRange: number[]) => void} onRangeCommitted - Callback function when the user stops dragging the slider.
 */

/**
 * PriceRangeSlider component provides a Material-UI slider for selecting a price range.
 * It also includes text fields for precise input of min and max values.
 *
 * @param {PriceRangeSliderProps} props - The props for the component.
 */
const PriceRangeSlider = ({
  initialRange,
  minPrice,
  maxPrice,
  onRangeChange,
  onRangeCommitted,
}) => {
  const theme = useTheme(); // Access the Material-UI theme for consistent styling

  // State to hold the current range value of the slider
  const [value, setValue] = useState(initialRange);

  // Effect to update the internal state if the initialRange prop changes from parent
  useEffect(() => {
    setValue(initialRange);
  }, [initialRange]);

  /**
   * Handles the change event of the slider.
   * Updates the internal state and calls the onRangeChange callback.
   * @param {Event} event - The event object.
   * @param {number | number[]} newValue - The new value of the slider.
   */
  const handleSliderChange = (event, newValue) => {
    setValue(newValue); // Update internal state
    onRangeChange(newValue); // Notify parent component of the change
  };

  /**
   * Handles the committed change event of the slider (when the user stops dragging).
   * Calls the onRangeCommitted callback.
   * @param {Event} event - The event object.
   * @param {number | number[]} newValue - The final value of the slider.
   */
  const handleSliderCommitted = (event, newValue) => {
    onRangeCommitted(newValue); // Notify parent component of the final committed value
  };

  /**
   * Handles changes in the minimum price input field.
   * @param {Object} event - The event object from the TextField.
   */
  const handleMinInputChange = (event) => {
    let newMin = Number(event.target.value);
    if (isNaN(newMin) || newMin < minPrice) newMin = minPrice;
    if (newMin > value[1]) newMin = value[1]; // Ensure min doesn't exceed max
    setValue([newMin, value[1]]);
    onRangeCommitted([newMin, value[1]]); // Commit change immediately for text input
  };

  /**
   * Handles changes in the maximum price input field.
   * @param {Object} event - The event object from the TextField.
   */
  const handleMaxInputChange = (event) => {
    let newMax = Number(event.target.value);
    if (isNaN(newMax) || newMax > maxPrice) newMax = maxPrice;
    if (newMax < value[0]) newMax = value[0]; // Ensure max doesn't go below min
    setValue([value[0], newMax]);
    onRangeCommitted([value[0], newMax]); // Commit change immediately for text input
  };

  /**
   * Formats the value for display below the slider.
   * @param {number} value - The current value of the slider.
   * @returns {string} - The formatted value.
   */
  const valueText = (value) => {
    return `$${value}`;
  };

  return (
    <Box
      sx={{
        width: '100%', // Full width for responsiveness
        maxWidth: 300, // Max width for desktop to prevent it from being too wide
        marginBottom: theme.spacing(3), // Spacing below the filter
        padding: theme.spacing(2), // Internal padding
        borderRadius: theme.shape.borderRadius, // Rounded corners
        backgroundColor: theme.palette.background.paper, // Background color from theme
        boxShadow: theme.shadows[1], // Subtle shadow for elevation
      }}
    >
      <Typography variant="h6" component="h3" gutterBottom sx={{ color: theme.palette.primary.main }}>
        Filter by Price
      </Typography>
      <Slider
        getAriaLabel={() => 'Price range'}
        value={value}
        onChange={handleSliderChange}
        onChangeCommitted={handleSliderCommitted}
        valueLabelDisplay="auto"
        getAriaValueText={valueText}
        min={minPrice}
        max={maxPrice}
        sx={{
          color: theme.palette.secondary.main, // Use secondary color for the slider track
          '& .MuiSlider-thumb': {
            borderRadius: '50%', // Ensure circular thumbs
            backgroundColor: theme.palette.primary.main, // Primary color for thumbs
          },
        }}
      />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
        <TextField
          label="Min Price"
          variant="outlined"
          size="small"
          type="number"
          value={value[0]}
          onChange={handleMinInputChange}
          inputProps={{
            step: 10,
            min: minPrice,
            max: value[1],
            'aria-labelledby': 'input-slider-min',
          }}
          InputProps={{
            startAdornment: <InputAdornment position="start">$</InputAdornment>,
          }}
          sx={{ width: '48%', borderRadius: theme.shape.borderRadius }}
        />
        <TextField
          label="Max Price"
          variant="outlined"
          size="small"
          type="number"
          value={value[1]}
          onChange={handleMaxInputChange}
          inputProps={{
            step: 10,
            min: value[0],
            max: maxPrice,
            'aria-labelledby': 'input-slider-max',
          }}
          InputProps={{
            startAdornment: <InputAdornment position="start">$</InputAdornment>,
          }}
          sx={{ width: '48%', borderRadius: theme.shape.borderRadius }}
        />
      </Box>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
        Selected Range: ${value[0]} - ${value[1]}
      </Typography>
    </Box>
  );
};

export default PriceRangeSlider;
