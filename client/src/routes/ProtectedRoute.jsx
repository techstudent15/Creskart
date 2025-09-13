// client/src/routes/ProtectedRoute.jsx

import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext'; // Import the AuthContext to get user authentication state
import LoadingSpinner from '../components/Common/LoadingSpinner'; // Import LoadingSpinner for loading state

/**
 * @typedef {Object} ProtectedRouteProps
 * @property {string[]} [allowedRoles] - An optional array of roles that are allowed to access this route.
 * If not provided, the route only requires the user to be authenticated.
 * Example: ['seller', 'admin']
 */

/**
 * ProtectedRoute component controls access to routes based on user authentication and roles.
 *
 * If the user is not authenticated, they are redirected to the login page.
 * If `allowedRoles` are specified, the user must also have one of the allowed roles.
 * If the user is authenticated and authorized, the child routes (Outlet) are rendered.
 *
 * @param {ProtectedRouteProps} props - The props for the component.
 */
const ProtectedRoute = ({ allowedRoles }) => {
  const { user, isAuthenticated, isLoading } = useAuth(); // Get user, isAuthenticated, and isLoading from AuthContext
  const location = useLocation(); // Get current location to redirect back after login

  // Show a loading spinner while the authentication status is being determined
  if (isLoading) {
    return <LoadingSpinner fullScreen message="Checking access permissions..." />;
  }

  // 1. Check if the user is authenticated
  if (!isAuthenticated) {
    // If not authenticated, redirect to login page,
    // passing the current location so the user can be redirected back after successful login.
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 2. If authenticated, check for role-based authorization (if allowedRoles are specified)
  if (allowedRoles && allowedRoles.length > 0) {
    // Check if the authenticated user's role is included in the allowedRoles array
    if (!user || !allowedRoles.includes(user.role)) {
      // If user is authenticated but does not have an allowed role,
      // redirect to a forbidden page or home page.
      // For now, redirecting to home, but a specific /forbidden page could be better.
      console.warn(`User with role '${user?.role}' attempted to access a restricted route. Required roles: ${allowedRoles.join(', ')}`);
      return <Navigate to="/" replace />; // Or to a /forbidden page
    }
  }

  // If the user is authenticated (and authorized by role if applicable), render the child routes.
  return <Outlet />;
};

export default ProtectedRoute;
