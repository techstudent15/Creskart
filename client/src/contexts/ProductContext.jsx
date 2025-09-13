// client/src/contexts/ProductContext.jsx

import React, { createContext, useState, useEffect, useContext } from 'react';
import productService from '../services/productService'; // Import your product service
import LoadingSpinner from '../components/Common/LoadingSpinner'; // Import the LoadingSpinner component
import AlertDialog from '../components/Common/AlertDialog'; // Import AlertDialog for error messages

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
 * // Add any other product properties you deem necessary
 */

/**
 * @typedef {Object} ProductContextType
 * @property {Product[]} products - An array of all fetched products.
 * @property {Product[]} filteredProducts - An array of products after applying filters.
 * @property {string[]} categories - An array of unique categories available.
 * @property {boolean} isLoading - True if products are currently being loaded.
 * @property {string | null} error - Any product-related error message.
 * @property {(filters: Object) => void} applyFilters - Function to apply filters to products.
 * @property {() => void} clearError - Function to clear the error message.
 * @property {(productId: string) => Product | undefined} getProductById - Function to get a product by its ID.
 */

// Create the ProductContext
export const ProductContext = createContext(null);

/**
 * ProductProvider component manages the product data and filtering logic.
 * It fetches products from the backend and provides them to child components.
 *
 * @param {Object} props - The component props.
 * @param {React.ReactNode} props.children - The child components that will consume the context.
 */
export const ProductProvider = ({ children }) => {
  // State to hold all fetched products
  const [products, setProducts] = useState([]);
  // State to hold products after applying filters
  const [filteredProducts, setFilteredProducts] = useState([]);
  // State to hold unique categories
  const [categories, setCategories] = useState([]);
  // State to indicate if products are currently being loaded
  const [isLoading, setIsLoading] = useState(true);
  // State to store any product-related error messages
  const [error, setError] = useState(null);
  // State to store current filter criteria
  const [currentFilters, setCurrentFilters] = useState({});

  /**
   * Fetches products from the backend on component mount.
   */
  useEffect(() => {
    const fetchProducts = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const fetchedProducts = await productService.getAllProducts();
        // Filter for approved products only for general display
        const approvedProducts = fetchedProducts.filter(p => p.status === 'approved');
        setProducts(approvedProducts);

        // Extract unique categories
        const uniqueCategories = [...new Set(approvedProducts.map(p => p.category))];
        setCategories(uniqueCategories);

        // Initialize filtered products with all approved products
        setFilteredProducts(approvedProducts);
      } catch (err) {
        console.error('Failed to fetch products:', err);
        setError(err.response?.data?.message || 'Failed to load products.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, []); // Run only once on component mount

  /**
   * Applies filters to the products.
   * @param {Object} filters - An object containing filter criteria (e.g., { category: 'Electronics', minPrice: 100 }).
   */
  const applyFilters = (filters) => {
    setCurrentFilters(filters); // Update current filters state

    let tempProducts = [...products];

    if (filters.category && filters.category !== '') {
      tempProducts = tempProducts.filter(product => product.category === filters.category);
    }

    if (filters.minPrice !== undefined && filters.maxPrice !== undefined) {
      tempProducts = tempProducts.filter(
        product => product.price >= filters.minPrice && product.price <= filters.maxPrice
      );
    }

    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      tempProducts = tempProducts.filter(
        product =>
          product.name.toLowerCase().includes(query) ||
          product.description.toLowerCase().includes(query)
      );
    }

    // Add more filters as needed (e.g., seller, rating, etc.)

    setFilteredProducts(tempProducts);
  };

  /**
   * Clears the current error message.
   */
  const clearError = () => {
    setError(null);
  };

  /**
   * Retrieves a product by its ID from the currently loaded products.
   * @param {string} productId - The ID of the product to retrieve.
   * @returns {Product | undefined} The product object if found, otherwise undefined.
   */
  const getProductById = (productId) => {
    return products.find(product => product._id === productId);
  };

  // Provide the product state and functions to children components
  const productContextValue = {
    products,
    filteredProducts,
    categories,
    isLoading,
    error,
    applyFilters,
    clearError,
    getProductById,
  };

  return (
    <ProductContext.Provider value={productContextValue}>
      {children}
      {/* Display AlertDialog for any product-related errors */}
      <AlertDialog
        open={!!error}
        title="Product Error"
        message={error}
        confirmText="OK"
        onConfirm={clearError}
        onCancel={clearError}
        showCancelButton={false}
      />
    </ProductContext.Provider>
  );
};

/**
 * Custom hook to easily consume the ProductContext.
 * @returns {ProductContextType} The product context value.
 */
export const useProducts = () => {
  const context = useContext(ProductContext);
  if (context === undefined) {
    throw new Error('useProducts must be used within a ProductProvider');
  }
  return context;
};
