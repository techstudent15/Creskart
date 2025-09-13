        // server/routes/adminRoutes.js

        const express = require('express');
        const router = express.Router();
        const { protect } = require('../middleware/authMiddleware'); // For authentication
        const { authorize } = require('../middleware/roleMiddleware'); // For role-based authorization
        const productController = require('../controllers/productController'); // For product management by admin

        /**
         * @desc Admin Routes
         * All routes in this file require 'admin' role.
         */

        // All product-related admin routes (like /products/all and /:id/status)
        // are now handled directly in productRoutes.js, as they fall under /api/products.
        // This file should primarily contain other admin-specific routes if any.

        // Example of an admin-specific route that would stay here:
        // router.get('/users/all', protect, authorize(['admin']), userController.getAllUsersForAdmin);
        // router.delete('/users/:id', protect, authorize(['admin']), userController.deleteUser);

        module.exports = router;
        