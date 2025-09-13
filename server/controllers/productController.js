// server/controllers/productController.js

const Product = require('../models/Product'); // Assuming you have a Product model
const path = require('path'); // Node.js built-in module for path manipulation
// const fs = require('fs'); // Uncomment if you want to delete files from disk

/**
 * @desc Register a new product
 * @route POST /api/products
 * @access Private (Seller only)
 * This route now expects a FormData body with a file upload.
 */
exports.registerProduct = async (req, res) => {
  const { name, description, price, category } = req.body;
  const sellerId = req.user.id; // Seller ID from authenticated user token

  // Check if a file was uploaded by multer
  if (!req.file) {
    return res.status(400).json({ message: 'No image file uploaded.' });
  }

  // The path to the uploaded file will be available in req.file.filename
  // For serving static files, we'll use a relative path from the static folder root.
  // Example: If file is saved to server/uploads/image.jpg, and static path is /uploads
  // then imageUrl will be /uploads/image.jpg
  const imageUrl = `/uploads/${req.file.filename}`; // Construct the URL path to the image

  // Basic validation for text fields
  if (!name || !description || !price || !category) {
    // If validation fails here, you might want to delete the already uploaded file
    // fs.unlink(req.file.path, (err) => { if (err) console.error('Error deleting uploaded file:', err); });
    return res.status(400).json({ message: 'Please enter all product fields (name, description, price, category).' });
  }

  try {
    const product = new Product({
      name,
      description,
      price,
      category,
      imageUrl, // Use the path to the uploaded image
      sellerId,
      status: 'pending', // Products are pending approval by default
    });

    await product.save();

    res.status(201).json({
      message: 'Product registered successfully and is pending approval',
      product,
    });
  } catch (error) {
    console.error(error);
    // If there's a DB error, you might want to delete the uploaded file
    // fs.unlink(req.file.path, (err) => { if (err) console.error('Error deleting uploaded file:', err); });
    res.status(500).json({ message: 'Server error during product registration' });
  }
};

/**
 * @desc Get all approved products (for general listing)
 * @route GET /api/products/approved
 * @access Public
 */
exports.getAllApprovedProducts = async (req, res) => {
  try {
    const products = await Product.find({ status: 'approved' }).sort({ createdAt: -1 });
    res.status(200).json(products);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching approved products' });
  }
};

/**
 * @desc Get a single product by ID
 * @route GET /api/products/:id
 * @access Public
 */
exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Only allow viewing if product is approved or if user is the seller/admin
    if (product.status !== 'approved' && (!req.user || (req.user.id !== product.sellerId.toString() && req.user.role !== 'admin'))) {
      return res.status(403).json({ message: 'You are not authorized to view this product' });
    }

    res.status(200).json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching product' });
  }
};

/**
 * @desc Get all products by a specific seller
 * @route GET /api/products/seller/:sellerId
 * @access Private (Seller or Admin only)
 */
exports.getProductsBySeller = async (req, res) => {
  try {
    // Ensure the authenticated user is either the seller themselves or an admin
    if (req.user.id !== req.params.sellerId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to view these products' });
    }

    const products = await Product.find({ sellerId: req.params.sellerId }).sort({ createdAt: -1 });
    res.status(200).json(products);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching seller products' });
  }
};

/**
 * @desc Get all products for admin review (all statuses)
 * @route GET /api/products/admin/all
 * @access Private (Admin only)
 */
exports.getAllProductsForAdmin = async (req, res) => {
  try {
    const products = await Product.find({}).sort({ createdAt: -1 });
    res.status(200).json(products);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching all products for admin' });
  }
};

/**
 * @desc Update product status (approve/reject)
 * @route PATCH /api/products/:id/status
 * @access Private (Admin only)
 */
exports.updateProductStatus = async (req, res) => {
  const { status } = req.body; // 'approved' or 'rejected'

  if (!['approved', 'rejected'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status provided' });
  }

  try {
    let product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    product.status = status;
    await product.save();

    res.status(200).json({ message: `Product status updated to ${status}`, product });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error updating product status' });
  }
};

/**
 * @desc Update an existing product's details.
 * @route PUT /api/products/:id
 * @access Private (Seller or Admin only)
 * This route also handles file uploads if image is updated.
 */
exports.updateProduct = async (req, res) => {
  const { name, description, price, category } = req.body;
  const sellerId = req.user.id; // Seller ID from authenticated user token

  try {
    let product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Check if the authenticated user is the product's seller or an admin
    if (product.sellerId.toString() !== sellerId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this product' });
    }

    // Update fields
    product.name = name || product.name;
    product.description = description || product.description;
    product.price = price || product.price;
    product.category = category || product.category;

    // Handle image update if a new file is uploaded
    if (req.file) {
      // Delete old image if it exists and is not a default/placeholder
      // You would need to implement fs.unlink for this
      // const fs = require('fs');
      // if (product.imageUrl && !product.imageUrl.includes('/uploads/placeholder.png')) {
      //   const oldImagePath = path.join(__dirname, '../..', product.imageUrl); // Adjust path as needed
      //   fs.unlink(oldImagePath, (err) => {
      //     if (err) console.error('Error deleting old image file:', err);
      //   });
      // }
      product.imageUrl = `/uploads/${req.file.filename}`; // Update with new image path
    }

    // If an approved product is edited, its status might revert to pending for re-approval
    if (product.status === 'approved' && (name || description || price || category || req.file)) {
        product.status = 'pending'; // Revert to pending if significant fields are changed or new image uploaded
    }

    await product.save();

    res.status(200).json({ message: 'Product updated successfully', product });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error updating product' });
  }
};

/**
 * @desc Delete a product
 * @route DELETE /api/products/:id
 * @access Private (Seller or Admin only)
 */
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Check if the authenticated user is the product's seller or an admin
    if (product.sellerId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this product' });
    }

    // Optionally delete the associated image file from disk
    // if (product.imageUrl && !product.imageUrl.includes('/uploads/placeholder.png')) {
    //   const imagePath = path.join(__dirname, '../..', product.imageUrl);
    //   fs.unlink(imagePath, (err) => {
    //     if (err) console.error('Error deleting product image file:', err);
    //   });
    // }

    await product.deleteOne();

    res.status(200).json({ message: 'Product removed' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error deleting product' });
  }
};
