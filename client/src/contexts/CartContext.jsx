// client/src/contexts/CartContext.jsx

import React, { createContext, useState, useEffect, useContext } from 'react';
// Assuming you might have a cartService for persistence (e.g., saving cart to backend)
// import cartService from '../services/cartService';

/**
 * @typedef {Object} CartItem
 * @property {string} _id - The unique ID of the product.
 * @property {string} name - The name of the product.
 * @property {number} price - The price of the product.
 * @property {string} imageUrl - The URL of the product image.
 * @property {number} quantity - The quantity of this product in the cart.
 */

/**
 * @typedef {Object} CartContextType
 * @property {CartItem[]} cartItems - An array of items currently in the cart.
 * @property {number} cartTotal - The total price of all items in the cart.
 * @property {number} cartItemCount - The total number of unique items in the cart.
 * @property {(product: Object, quantity?: number) => void} addToCart - Function to add a product to the cart.
 * @property {(productId: string) => void} removeFromCart - Function to remove a product from the cart.
 * @property {(productId: string, quantity: number) => void} updateQuantity - Function to update the quantity of a product.
 * @property {() => void} clearCart - Function to clear all items from the cart.
 * @property {() => number} getTotalItems - Function to get the total count of all items (sum of quantities).
 */

// Create the CartContext
export const CartContext = createContext(null);

/**
 * CartProvider component manages the shopping cart state for the application.
 * It provides cart items, total, item count, and functions to manipulate the cart.
 * Cart state is persisted in localStorage.
 *
 * @param {Object} props - The component props.
 * @param {React.ReactNode} props.children - The child components that will consume the context.
 */
export const CartProvider = ({ children }) => {
  // Initialize cart items from localStorage or an empty array
  const [cartItems, setCartItems] = useState(() => {
    try {
      const localCart = localStorage.getItem('creskart_cart');
      return localCart ? JSON.parse(localCart) : [];
    } catch (error) {
      console.error("Failed to parse cart from localStorage:", error);
      return [];
    }
  });

  // Effect to persist cart items to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('creskart_cart', JSON.stringify(cartItems));
    // If you had a backend cart service, you would also sync with it here:
    // cartService.saveCart(cartItems);
  }, [cartItems]);

  // Calculate cart total whenever cartItems change
  const cartTotal = cartItems.reduce((total, item) => total + item.price * item.quantity, 0);

  // Calculate total unique items in the cart (number of different products)
  const cartItemCount = cartItems.length;

  /**
   * Calculates the total number of all items in the cart (sum of quantities).
   * Used for the badge count.
   */
  const getTotalItems = () => {
    return cartItems.reduce((total, item) => total + item.quantity, 0);
  };

  /**
   * Adds a product to the cart or increments its quantity if it already exists.
   * @param {Object} product - The product object to add. Must have _id, name, price, imageUrl.
   * @param {number} [quantity=1] - The quantity to add.
   */
  const addToCart = (product, quantity = 1) => {
    setCartItems((prevItems) => {
      const existingItemIndex = prevItems.findIndex((item) => item._id === product._id);

      if (existingItemIndex > -1) {
        // Product already in cart, update quantity
        const updatedItems = [...prevItems];
        updatedItems[existingItemIndex] = {
          ...updatedItems[existingItemIndex],
          quantity: updatedItems[existingItemIndex].quantity + quantity,
        };
        return updatedItems;
      } else {
        // Product not in cart, add new item
        return [...prevItems, { ...product, quantity }];
      }
    });
  };

  /**
   * Removes a product from the cart completely.
   * @param {string} productId - The ID of the product to remove.
   */
  const removeFromCart = (productId) => {
    setCartItems((prevItems) => prevItems.filter((item) => item._id !== productId));
  };

  /**
   * Updates the quantity of a specific product in the cart.
   * If quantity is 0 or less, the item is removed.
   * @param {string} productId - The ID of the product to update.
   * @param {number} quantity - The new quantity for the product.
   */
  const updateQuantity = (productId, quantity) => {
    setCartItems((prevItems) => {
      const existingItemIndex = prevItems.findIndex((item) => item._id === productId);

      if (existingItemIndex > -1) {
        if (quantity <= 0) {
          // Remove item if quantity is 0 or less
          return prevItems.filter((item) => item._id !== productId);
        } else {
          // Update quantity
          const updatedItems = [...prevItems];
          updatedItems[existingItemIndex] = {
            ...updatedItems[existingItemIndex],
            quantity: quantity,
          };
          return updatedItems;
        }
      }
      return prevItems; // If item not found, return previous state
    });
  };

  /**
   * Clears all items from the cart.
   */
  const clearCart = () => {
    setCartItems([]);
  };

  // Provide the cart state and functions to children components
  const cartContextValue = {
    cartItems,
    cartTotal,
    cartItemCount,
    getTotalItems, // Added getTotalItems to context value
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
  };

  return (
    <CartContext.Provider value={cartContextValue}>
      {children}
    </CartContext.Provider>
  );
};

/**
 * Custom hook to easily consume the CartContext.
 * @returns {CartContextType} The cart context value.
 */
export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
