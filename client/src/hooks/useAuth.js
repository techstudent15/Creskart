// client/src/contexts/AuthContext.jsx

import React, { createContext, useState, useEffect, useContext } from 'react';
import authService from '../services/authService'; // Import your authentication service
import LoadingSpinner from '../components/Common/LoadingSpinner'; // Import the LoadingSpinner component
import AlertDialog from '../components/Common/AlertDialog'; // Import AlertDialog for error messages

/**
 * @typedef {Object} User
 * @property {string} _id - User ID.
 * @property {string} email - User email.
 * @property {string} role - User role ('customer', 'seller', 'admin').
 * @property {string} name - User's name.
 * // Add any other user properties you deem necessary
 */

/**
 * @typedef {Object} AuthContextType
 * @property {User | null} user - The authenticated user object, or null if not authenticated.
 * @property {boolean} isAuthenticated - True if a user is logged in, false otherwise.
 * @property {boolean} isLoading - True if authentication state is being loaded/checked.
 * @property {(email: string, password: string) => Promise<boolean>} login - Function to log in a user.
 * @property {() => void} logout - Function to log out the current user.
 * @property {(userData: Object) => Promise<boolean>} register - Function to register a new user.
 * @property {string | null} error - Any authentication error message.
 * @property {() => void} clearError - Function to clear the error message.
 */

// Create the AuthContext
export const AuthContext = createContext(null);

/**
 * AuthProvider component manages the authentication state for the entire application.
 * It provides user information, login/logout/register functions, and loading/error states.
 *
 * @param {Object} props - The component props.
 * @param {React.ReactNode} props.children - The child components that will consume the context.
 */
export const AuthProvider = ({ children }) => {
  // State to hold the authenticated user data
  const [user, setUser] = useState(null);
  // State to indicate if the authentication status is currently being loaded
  const [isLoading, setIsLoading] = useState(true);
  // State to store any authentication-related error messages
  const [error, setError] = useState(null);

  /**
   * Checks for an existing token in local storage on component mount
   * and attempts to fetch user data.
   */
  useEffect(() => {
    const loadUser = async () => {
      try {
        const token = localStorage.getItem('token');
        if (token) {
          // Attempt to get user data from the backend using the token
          // This assumes authService has a method like 'getProfile' that validates the token
          // and returns user data.
          const userData = await authService.getProfile(token);
          if (userData) {
            setUser(userData);
          } else {
            // If token is invalid or expired, clear it
            localStorage.removeItem('token');
          }
        }
      } catch (err) {
        console.error('Failed to load user from token:', err);
        localStorage.removeItem('token'); // Clear invalid token
        setError('Session expired or invalid. Please log in again.');
      } finally {
        setIsLoading(false); // Authentication check is complete
      }
    };

    loadUser();
  }, []); // Run only once on component mount

  /**
   * Handles user login.
   * @param {string} email - The user's email.
   * @param {string} password - The user's password.
   * @returns {Promise<boolean>} True if login is successful, false otherwise.
   */
  const login = async (email, password) => {
    setIsLoading(true);
    setError(null); // Clear previous errors
    try {
      const data = await authService.login(email, password);
      if (data && data.token && data.user) {
        localStorage.setItem('token', data.token); // Store JWT token
        setUser(data.user); // Set user data
        return true;
      }
      setError('Login failed. Please check your credentials.');
      return false;
    } catch (err) {
      console.error('Login error:', err);
      // Display a more user-friendly error message based on the backend response
      setError(err.response?.data?.message || 'An unexpected error occurred during login.');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Handles user registration.
   * @param {Object} userData - User registration data (e.g., name, email, password, role).
   * @returns {Promise<boolean>} True if registration is successful, false otherwise.
   */
  const register = async (userData) => {
    setIsLoading(true);
    setError(null); // Clear previous errors
    try {
      const data = await authService.register(userData);
      if (data && data.token && data.user) {
        localStorage.setItem('token', data.token); // Store JWT token
        setUser(data.user); // Set user data
        return true;
      }
      setError('Registration failed. Please try again.');
      return false;
    } catch (err) {
      console.error('Registration error:', err);
      setError(err.response?.data?.message || 'An unexpected error occurred during registration.');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Handles user logout.
   * Clears user data and token from local storage.
   */
  const logout = () => {
    localStorage.removeItem('token'); // Remove JWT token
    setUser(null); // Clear user data
    // Optionally, you might want to redirect the user to the login page here
    // or handle it in the component that calls logout.
  };

  /**
   * Clears the current error message.
   */
  const clearError = () => {
    setError(null);
  };

  // Provide the authentication state and functions to children components
  const authContextValue = {
    user,
    isAuthenticated: !!user, // Convert user object to boolean
    isLoading,
    error,
    login,
    logout,
    register,
    clearError,
  };

  // Show a loading spinner while checking authentication status
  if (isLoading) {
    return <LoadingSpinner fullScreen message="Checking authentication..." />;
  }

  return (
    <AuthContext.Provider value={authContextValue}>
      {children}
      {/* Display AlertDialog for any authentication errors */}
      <AlertDialog
        open={!!error}
        title="Authentication Error"
        message={error}
        confirmText="OK"
        onConfirm={clearError}
        onCancel={clearError} // Allow closing with cancel as well
        showCancelButton={false} // Only show OK button for errors
      />
    </AuthContext.Provider>
  );
};

/**
 * Custom hook to easily consume the AuthContext.
 * @returns {AuthContextType} The authentication context value.
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
