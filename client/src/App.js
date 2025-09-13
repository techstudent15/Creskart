// client/src/App.js

import React from 'react';
import AppRoutes from './routes/AppRoutes'; // Import your AppRoutes component
import { CartProvider } from './contexts/CartContext'; // Import CartProvider
import { AuthProvider } from './contexts/AuthContext'; // Assuming you have AuthProvider

/**
 * The main App component for CRESKART.
 * This component primarily serves as the entry point for the React application,
 * rendering the main routing configuration.
 *
 * All global providers (Auth, Cart, Product) and the Material-UI theme
 * are handled within AppRoutes.jsx for better organization.
 */
function App() {
  return (
    // Wrap the AppRoutes with CartProvider to make cart context available globally
    // Assuming AppRoutes already contains BrowserRouter and ThemeProvider
    <AuthProvider> {/* Assuming AuthProvider is here or in AppRoutes */}
      <CartProvider>
        <AppRoutes />
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
