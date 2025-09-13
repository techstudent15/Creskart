// server/routes/productRoutes.js

const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController'); // Import product controller
const { protect } = require('../middleware/authMiddleware'); // For authentication
const { authorize } = require('../middleware/roleMiddleware'); // For role-based authorization
const { checkSellerAgreement } = require('../middleware/agreementMiddleware'); // For seller agreement check
const multer = require('multer'); // Import multer
const path = require('path'); // Import path module for directory handling

// Configure multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Ensure this directory exists: server/uploads/
    cb(null, path.join(__dirname, '..', 'uploads')); // Files will be stored in server/uploads/
  },
  filename: (req, file, cb) => {
    // Create a unique filename: fieldname-timestamp.ext
    cb(null, `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`);
  },
});

// Filter for image files
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB file size limit
});

/**
 * @desc Product Routes
 * These routes handle product creation, fetching, updating, and deletion.
 */

// Register a new product
// POST /api/products
// Requires seller authentication and agreement to terms
router.post(
  '/',
  protect,
  authorize(['seller']),
  checkSellerAgreement,
  upload.single('productImage'), // 'productImage' is the field name from the frontend FormData
  productController.registerProduct
);

// Get all approved products (for general listing)
// GET /api/products/approved
router.get('/approved', productController.getAllApprovedProducts);

// Get a single product by ID
// GET /api/products/:id
// Accessible by public if approved, or by seller/admin if authenticated
router.get('/:id', protect, productController.getProductById);

// Get all products by a specific seller
// GET /api/products/seller/:sellerId
// Requires seller or admin authentication
router.get('/seller/:sellerId', protect, authorize(['seller', 'admin']), productController.getProductsBySeller);

// Admin: Get all products (including pending) for admin review
// GET /api/products/admin/all - This is the correct location for this route
router.get('/admin/all', protect, authorize(['admin']), productController.getAllProductsForAdmin);

// Admin: Update product status (approve/reject)
// PATCH /api/products/:id/status - This is the correct location for this route
router.patch('/:id/status', protect, authorize(['admin']), productController.updateProductStatus);


// Update an existing product (by seller or admin)
// PUT /api/products/:id
// Requires seller or admin authentication, and can optionally handle file upload
router.put(
  '/:id',
  protect,
  authorize(['seller', 'admin']),
  upload.single('productImage'), // 'productImage' is the field name for potential image update
  productController.updateProduct
);

// Delete a product
// DELETE /api/products/:id
// Requires seller or admin authentication
router.delete('/:id', protect, authorize(['seller', 'admin']), productController.deleteProduct);

module.exports = router;
