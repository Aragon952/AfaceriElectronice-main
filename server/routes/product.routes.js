const { Product } = require('../database/models');
const express = require('express');
const { verifyToken, authorizeRoles } = require('../utils/token.js');

const router = express.Router();

// GET /products (public)
router.get('/', async (req, res) => {
  try {
    const products = await Product.findAll();
    res.status(200).json({ success: true, message: 'Products retrieved successfully', data: products });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error retrieving products', data: error.message });
  }
});

// GET /products/:id (public)
router.get('/:id', async (req, res) => {
  try {
    const id = req.params.id;

    if (isNaN(id)) {
      return res.status(400).json({ success: false, message: 'Product id is not valid', data: {} });
    }

    const product = await Product.findByPk(id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found', data: {} });
    }

    res.status(200).json({ success: true, message: 'Product was found', data: product });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error retrieving product', data: error.message });
  }
});

// POST /products (numai seller + admin)
router.post('/', verifyToken, authorizeRoles('seller', 'admin'), async (req, res) => {
  try {
    const { name, description, price, category, image, stock } = req.body;

    const product = await Product.create({
      name,
      description,
      price,
      category,
      image,
      stock,
      sellerId: req.userId, // 👈 IMPORTANT: luăm seller-ul din token
    });

    res.status(201).json({ success: true, message: 'Product created successfully', data: product });
  } catch (error) {
    console.error('Error creating product:', error);
    res.status(500).json({ success: false, message: 'Error creating product', data: error.message });
  }
});

// PUT /products/:id (seller-ul care a creat produsul sau admin)
router.put('/:id', verifyToken, authorizeRoles('seller', 'admin'), async (req, res) => {
  try {
    const id = req.params.id;

    if (isNaN(id)) {
      return res.status(400).json({ success: false, message: 'Product id is not valid', data: {} });
    }

    const product = await Product.findByPk(id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found', data: {} });
    }

    // dacă e seller, nu lăsăm să editeze produsele altcuiva
    if (req.userRole === 'seller' && product.sellerId !== req.userId) {
      return res.status(403).json({ success: false, message: 'Not allowed to edit this product', data: {} });
    }

    const updatedProduct = await product.update({
      ...req.body,
    });

    res.status(200).json({ success: true, message: 'Product updated successfully', data: updatedProduct });
  } catch (error) {
    console.error('Error updating product:', error);
    res.status(500).json({ success: false, message: 'Error updating product', data: error.message });
  }
});

// DELETE /products/:id (seller-ul care a creat produsul sau admin)
router.delete('/:id', verifyToken, authorizeRoles('seller', 'admin'), async (req, res) => {
  try {
    const id = req.params.id;

    if (isNaN(id)) {
      return res.status(400).json({ success: false, message: 'Product id is not valid', data: {} });
    }

    const product = await Product.findByPk(id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found', data: {} });
    }

    if (req.userRole === 'seller' && product.sellerId !== req.userId) {
      return res.status(403).json({ success: false, message: 'Not allowed to delete this product', data: {} });
    }

    await product.destroy();

    res.status(200).json({ success: true, message: 'Product successfully deleted', data: {} });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({ success: false, message: 'Error deleting product', data: error.message });
  }
});

module.exports = router;
