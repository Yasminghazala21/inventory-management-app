const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const multer = require('multer');

// Configure multer for file uploads
const upload = multer({ dest: 'uploads/' });

// Product CRUD routes
router.get('/products', productController.getAllProducts);
router.get('/products/:id', productController.getProductById);
router.post('/products', productController.createProduct);
router.put('/products/:id', productController.updateProduct);
router.delete('/products/:id', productController.deleteProduct);

// Import/Export routes
router.post('/products/import', upload.single('csvFile'), productController.importProducts);
router.get('/products/export', productController.exportProducts);

// Inventory history route
router.get('/products/:id/history', productController.getInventoryHistory);

module.exports = router;
