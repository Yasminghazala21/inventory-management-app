const db = require('../db/database');
const { validationResult } = require('express-validator');
const fs = require('fs');
const csv = require('csv-parser');
const path = require('path');

// Get all products
exports.getAllProducts = (req, res) => {
  const sql = 'SELECT * FROM products ORDER BY created_at DESC';
  
  db.all(sql, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({
      message: 'success',
      data: rows
    });
  });
};

// Get product by ID
exports.getProductById = (req, res) => {
  const { id } = req.params;
  const sql = 'SELECT * FROM products WHERE id = ?';
  
  db.get(sql, [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json({
      message: 'success',
      data: row
    });
  });
};

// Create new product
exports.createProduct = (req, res) => {
  const { name, unit, category, brand, stock, status, image } = req.body;
  
  // Validation
  if (!name || stock === undefined) {
    return res.status(400).json({ error: 'Name and stock are required' });
  }
  
  const sql = `
    INSERT INTO products (name, unit, category, brand, stock, status, image)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;
  
  const params = [name, unit, category, brand, stock, status, image];
  
  db.run(sql, params, function(err) {
    if (err) {
      if (err.message.includes('UNIQUE')) {
        return res.status(400).json({ error: 'Product name already exists' });
      }
      return res.status(500).json({ error: err.message });
    }
    
    res.status(201).json({
      message: 'Product created successfully',
      data: {
        id: this.lastID,
        name,
        unit,
        category,
        brand,
        stock,
        status,
        image
      }
    });
  });
};

// Update product
exports.updateProduct = (req, res) => {
  const { id } = req.params;
  const { name, unit, category, brand, stock, status, image } = req.body;
  
  // First, get the old product data
  db.get('SELECT * FROM products WHERE id = ?', [id], (err, oldProduct) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    
    if (!oldProduct) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    // Update the product
    const sql = `
      UPDATE products 
      SET name = ?, unit = ?, category = ?, brand = ?, 
          stock = ?, status = ?, image = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;
    
    const params = [name, unit, category, brand, stock, status, image, id];
    
    db.run(sql, params, function(err) {
      if (err) {
        if (err.message.includes('UNIQUE')) {
          return res.status(400).json({ error: 'Product name already exists' });
        }
        return res.status(500).json({ error: err.message });
      }
      
      // If stock changed, record in history
      if (oldProduct.stock !== stock) {
        const historySql = `
          INSERT INTO inventory_history (product_id, old_quantity, new_quantity, change_date, user_info)
          VALUES (?, ?, ?, ?, ?)
        `;
        
        const historyParams = [
          id,
          oldProduct.stock,
          stock,
          new Date().toISOString(),
          'System Update' // You can add user info later with authentication
        ];
        
        db.run(historySql, historyParams, (err) => {
          if (err) {
            console.error('Error recording history:', err.message);
          }
        });
      }
      
      res.json({
        message: 'Product updated successfully',
        data: {
          id,
          name,
          unit,
          category,
          brand,
          stock,
          status,
          image
        }
      });
    });
  });
};

// Delete product
exports.deleteProduct = (req, res) => {
  const { id } = req.params;
  const sql = 'DELETE FROM products WHERE id = ?';
  
  db.run(sql, [id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    res.json({
      message: 'Product deleted successfully',
      changes: this.changes
    });
  });
};

// Import products from CSV
exports.importProducts = (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }
  
  const results = [];
  const filePath = req.file.path;
  
  fs.createReadStream(filePath)
    .pipe(csv())
    .on('data', (data) => results.push(data))
    .on('end', () => {
      let addedCount = 0;
      let skippedCount = 0;
      let processedCount = 0;
      
      results.forEach((product) => {
        const { name, unit, category, brand, stock, status, image } = product;
        
        // Check if product exists
        db.get('SELECT id FROM products WHERE name = ?', [name], (err, row) => {
          if (err) {
            console.error('Error checking product:', err.message);
            skippedCount++;
          } else if (row) {
            // Product already exists, skip
            skippedCount++;
          } else {
            // Insert new product
            const sql = `
              INSERT INTO products (name, unit, category, brand, stock, status, image)
              VALUES (?, ?, ?, ?, ?, ?, ?)
            `;
            
            const params = [name, unit, category, brand, stock || 0, status, image];
            
            db.run(sql, params, function(err) {
              if (err) {
                console.error('Error inserting product:', err.message);
                skippedCount++;
              } else {
                addedCount++;
              }
            });
          }
          
          processedCount++;
          
          // Send response when all products are processed
          if (processedCount === results.length) {
            // Delete the uploaded file
            fs.unlinkSync(filePath);
            
            res.json({
              message: 'Import completed',
              added: addedCount,
              skipped: skippedCount,
              total: results.length
            });
          }
        });
      });
    })
    .on('error', (error) => {
      console.error('Error parsing CSV:', error.message);
      res.status(500).json({ error: 'Error parsing CSV file' });
    });
};

// Export products to CSV
exports.exportProducts = (req, res) => {
  const sql = 'SELECT * FROM products';
  
  db.all(sql, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    
    // Create CSV header
    const headers = ['id', 'name', 'unit', 'category', 'brand', 'stock', 'status', 'image'];
    let csv = headers.join(',') + '\n';
    
    // Add data rows
    rows.forEach((row) => {
      const values = headers.map(header => {
        const value = row[header] || '';
        // Escape commas and quotes in values
        return `"${String(value).replace(/"/g, '""')}"`;
      });
      csv += values.join(',') + '\n';
    });
    
    // Set response headers for file download
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="products.csv"');
    res.status(200).send(csv);
  });
};

// Get inventory history for a product
exports.getInventoryHistory = (req, res) => {
  const { id } = req.params;
  const sql = `
    SELECT * FROM inventory_history 
    WHERE product_id = ? 
    ORDER BY change_date DESC
  `;
  
  db.all(sql, [id], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    
    res.json({
      message: 'success',
      data: rows
    });
  });
};

// Get all products with pagination and sorting
exports.getAllProducts = (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;
  const sortField = req.query.sort || 'created_at';
  const sortOrder = req.query.order || 'DESC';
  
  // Validate sort field to prevent SQL injection
  const allowedSortFields = ['id', 'name', 'category', 'brand', 'stock', 'created_at'];
  const validSortField = allowedSortFields.includes(sortField) ? sortField : 'created_at';
  const validSortOrder = ['ASC', 'DESC'].includes(sortOrder.toUpperCase()) ? sortOrder.toUpperCase() : 'DESC';
  
  // Count total products
  db.get('SELECT COUNT(*) as total FROM products', [], (err, countResult) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    
    const totalProducts = countResult.total;
    const totalPages = Math.ceil(totalProducts / limit);
    
    // Get paginated products
    const sql = `
      SELECT * FROM products 
      ORDER BY ${validSortField} ${validSortOrder}
      LIMIT ? OFFSET ?
    `;
    
    db.all(sql, [limit, offset], (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      
      res.json({
        message: 'success',
        data: rows,
        pagination: {
          currentPage: page,
          totalPages: totalPages,
          totalProducts: totalProducts,
          limit: limit,
          hasNextPage: page < totalPages,
          hasPreviousPage: page > 1
        }
      });
    });
  });
};
