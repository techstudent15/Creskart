// client/src/components/CategoryFilter/CategoryFilter.jsx

import React, { useState, useEffect } from 'react';
import {
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Typography,
  useTheme,
} from '@mui/material';

/**
 * @typedef {Object} CategoryFilterProps
 * @property {string[]} categories - An array of available product categories (e.g., ['Electronics', 'Books', 'Clothing']).
 * @property {string} selectedCategory - The currently selected category.
 * @property {(category: string) => void} onCategoryChange - Callback function to handle category selection changes.
 */

/**
 * CategoryFilter component provides a dropdown to filter products by category.
 * It uses Material-UI components for a clean and responsive design.
 *
 * @param {CategoryFilterProps} props - The props for the component.
 */
const CategoryFilter = ({ categories, selectedCategory, onCategoryChange }) => {
  const theme = useTheme(); // Access the Material-UI theme for consistent styling

  // Internal state to manage the selected category in the dropdown
  // It's initialized with the prop value to ensure controlled component behavior
  const [currentCategory, setCurrentCategory] = useState(selectedCategory || '');

  // Effect to update internal state if the selectedCategory prop changes from parent
  useEffect(() => {
    setCurrentCategory(selectedCategory || '');
  }, [selectedCategory]);

  /**
   * Handles the change event of the category select dropdown.
   * Updates the internal state and calls the parent's onCategoryChange callback.
   * @param {Object} event - The event object from the Select component.
   */
  const handleChange = (event) => {
    const newCategory = event.target.value;
    setCurrentCategory(newCategory); // Update internal state
    onCategoryChange(newCategory); // Notify parent component of the change
  };

  return (
    <Box
      sx={{
        minWidth: 200, // Minimum width for the filter box
        marginBottom: theme.spacing(3), // Spacing below the filter
        padding: theme.spacing(2), // Internal padding
        borderRadius: theme.shape.borderRadius, // Rounded corners
        backgroundColor: theme.palette.background.paper, // Background color from theme
        boxShadow: theme.shadows[1], // Subtle shadow for elevation
      }}
    >
      <Typography variant="h6" component="h3" gutterBottom sx={{ color: theme.palette.primary.main }}>
        Filter by Category
      </Typography>
      <FormControl fullWidth variant="outlined" size="small">
        <InputLabel id="category-select-label">Category</InputLabel>
        <Select
          labelId="category-select-label"
          id="category-select"
          value={currentCategory}
          label="Category"
          onChange={handleChange}
          sx={{ borderRadius: theme.shape.borderRadius }} // Apply rounded corners to the select
        >
          {/* Option to show all products */}
          <MenuItem value="">
            <em>All Categories</em>
          </MenuItem>
          {/* Map through the categories prop to create MenuItem for each category */}
          {categories.map((category) => (
            <MenuItem key={category} value={category}>
              {category}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Box>
  );
};

export default CategoryFilter;
