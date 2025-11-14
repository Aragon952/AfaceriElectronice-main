// server/routes/orderItem.routes.js
const express = require('express');
const { OrderItem, Order, Product, User } = require('../database/models');
const { verifyToken, authorizeRoles } = require('../utils/token.js');

const router = express.Router();

/**
 * GET /order-items
 * - doar admin
 */
router.get('/', verifyToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const items = await OrderItem.findAll({
      include: [
        { model: Product }, // Product asociat
        { model: Order },   // Order asociat
      ],
    });

    res.status(200).json({ success: true, message: 'Order items retrieved successfully', data: items });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error retrieving order items', data: error.message });
  }
});

/**
 * GET /order-items/my
 * - seller: vede doar liniile lui
 * - admin: poate vedea toate sau filtra după sellerId (query)
 */
router.get('/my', verifyToken, authorizeRoles('seller', 'admin'), async (req, res) => {
  try {
    const where = {};

    if (req.userRole === 'seller') {
      where.sellerId = req.userId;
    } else if (req.userRole === 'admin' && req.query.sellerId) {
      where.sellerId = req.query.sellerId;
    }

    const items = await OrderItem.findAll({
      where,
      include: [
        {
          model: Product,
          attributes: ['id', 'name', 'price', 'image'],
        },
        {
          model: Order,
          attributes: ['id', 'status', 'total', 'created_at'],
          include: [
            {
              model: User,
              as: 'customer',
              attributes: ['id', 'name', 'email'],
            },
          ],
        },
      ],
      order: [['created_at', 'DESC']],
    });

    res.status(200).json({
      success: true,
      message: 'Seller order items retrieved successfully',
      data: items,
    });
  } catch (error) {
    console.error('Error retrieving seller order items:', error);
    res.status(500).json({
      success: false,
      message: 'Error retrieving seller order items',
      data: error.message,
    });
  }
});

/**
 * GET /order-items/:id
 */
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);

    if (isNaN(id)) {
      return res.status(400).json({ success: false, message: 'Order item id is not valid', data: {} });
    }

    const item = await OrderItem.findByPk(id, {
      include: [
        { model: Product },
        {
          model: Order,
          include: [
            { model: User, as: 'customer', attributes: ['id', 'name', 'email'] },
          ],
        },
      ],
    });

    if (!item) {
      return res.status(404).json({ success: false, message: 'Order item not found', data: {} });
    }

    // admin vede tot; ceilalți doar dacă sunt implicați
    if (req.userRole !== 'admin') {
      const isSeller = item.sellerId === req.userId;
      const isCustomer = item.Order && item.Order.customerId === req.userId;

      if (!isSeller && !isCustomer) {
        return res.status(403).json({
          success: false,
          message: 'Not allowed to view this order item',
          data: {},
        });
      }
    }

    res.status(200).json({ success: true, message: 'Order item found', data: item });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error retrieving order item', data: error.message });
  }
});

/**
 * POST /order-items
 * - clientul adaugă un produs într-o comandă
 */
router.post('/', verifyToken, async (req, res) => {
  try {
    const { orderId, productId, quantity } = req.body;

    if (!orderId || !productId || !quantity) {
      return res.status(400).json({
        success: false,
        message: 'orderId, productId and quantity are required',
        data: {},
      });
    }

    const order = await Order.findByPk(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found', data: {} });
    }

    if (req.userRole !== 'admin' && order.customerId !== req.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not allowed to modify this order',
        data: {},
      });
    }

    const product = await Product.findByPk(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found', data: {} });
    }

    const item = await OrderItem.create({
      orderId,
      productId,
      sellerId: product.sellerId,
      quantity,
      unitPrice: product.price,
    });

    res.status(201).json({
      success: true,
      message: 'Order item created successfully',
      data: item,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error creating order item', data: error.message });
  }
});

/**
 * PATCH /order-items/:id/status
 * - seller: poate schimba statusul doar pentru liniile lui
 * - admin: poate schimba orice
 */
router.patch('/:id/status', verifyToken, authorizeRoles('seller', 'admin'), async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { lineStatus } = req.body;

    if (isNaN(id)) {
      return res.status(400).json({ success: false, message: 'Order item id is not valid', data: {} });
    }

    const item = await OrderItem.findByPk(id);

    if (!item) {
      return res.status(404).json({ success: false, message: 'Order item not found', data: {} });
    }

    if (req.userRole === 'seller' && item.sellerId !== req.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not allowed to update this order item status',
        data: {},
      });
    }

    item.lineStatus = lineStatus;
    await item.save();

    res.status(200).json({
      success: true,
      message: 'Order item status updated successfully',
      data: item,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating order item status',
      data: error.message,
    });
  }
});

/**
 * PUT /order-items/:id
 * - update general (admin / seller pentru liniile lui)
 */
router.put('/:id', verifyToken, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);

    if (isNaN(id)) {
      return res.status(400).json({ success: false, message: 'Order item id is not valid', data: {} });
    }

    const item = await OrderItem.findByPk(id);

    if (!item) {
      return res.status(404).json({ success: false, message: 'Order item not found', data: {} });
    }

    if (req.userRole !== 'admin' && item.sellerId !== req.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not allowed to update this order item',
        data: {},
      });
    }

    const { quantity, lineStatus } = req.body;

    const updatedItem = await item.update({
      quantity: quantity ?? item.quantity,
      lineStatus: lineStatus ?? item.lineStatus,
    });

    res.status(200).json({
      success: true,
      message: 'Order item updated successfully',
      data: updatedItem,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating order item',
      data: error.message,
    });
  }
});

/**
 * DELETE /order-items/:id
 * - doar admin
 */
router.delete('/:id', verifyToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);

    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Order item id is not valid',
        data: {},
      });
    }

    const item = await OrderItem.findByPk(id);

    if (!item) {
      return res.status(404).json({ success: false, message: 'Order item not found', data: {} });
    }

    await item.destroy();

    res.status(200).json({
      success: true,
      message: 'Order item successfully deleted',
      data: {},
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting order item',
      data: error.message,
    });
  }
});

module.exports = router;
