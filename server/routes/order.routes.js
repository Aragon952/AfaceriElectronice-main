// server/routes/order.routes.js
const express = require('express');
const { Order, OrderItem, Product, User } = require('../database/models');
const { verifyToken, authorizeRoles } = require('../utils/token.js');

const router = express.Router();

/**
 * GET /orders
 * - doar admin
 */
router.get('/', verifyToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const orders = await Order.findAll({
      include: [
        {
          model: User,
          as: 'customer',
          attributes: ['id', 'name', 'email'],
        },
        {
          model: OrderItem,
          include: [{ model: Product }],
        },
      ],
      order: [['created_at', 'DESC']],
    });

    res.status(200).json({ success: true, message: 'Orders retrieved successfully', data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error retrieving orders', data: error.message });
  }
});

/**
 * GET /orders/my
 * - clientul vede comenzile lui
 */
router.get('/my', verifyToken, authorizeRoles('customer', 'admin'), async (req, res) => {
  try {
    const where = {};

    if (req.userRole === 'customer') {
      where.customerId = req.userId;
    } else if (req.userRole === 'admin' && req.query.customerId) {
      where.customerId = req.query.customerId;
    }

    const orders = await Order.findAll({
      where,
      include: [
        {
          model: OrderItem,
          include: [{ model: Product }],
        },
      ],
      order: [['created_at', 'DESC']],
    });

    res.status(200).json({
      success: true,
      message: 'Customer orders retrieved successfully',
      data: orders,
    });
  } catch (error) {
    console.error('Error retrieving customer orders:', error);
    res.status(500).json({
      success: false,
      message: 'Error retrieving customer orders',
      data: error.message,
    });
  }
});

/**
 * POST /orders/checkout
 * - creează o comandă nouă cu liniile de comandă
 * body: { items: [{ productId, quantity }] }
 */
router.post('/checkout', verifyToken, authorizeRoles('customer', 'admin'), async (req, res) => {
  try {
    const { items } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Items array is required',
        data: {},
      });
    }

    // luăm toate produsele din DB
    const productIds = items.map((i) => i.productId);
    const products = await Product.findAll({ where: { id: productIds } });

    if (products.length !== items.length) {
      return res.status(400).json({
        success: false,
        message: 'Some products do not exist',
        data: {},
      });
    }

    // calculăm totalul și pregătim liniile
    let total = 0;
    const orderItemsPayload = [];

    for (const item of items) {
      const product = products.find((p) => p.id === item.productId);
      if (!product) continue;

      const quantity = Math.max(1, parseInt(item.quantity, 10) || 1);
      const lineTotal = quantity * product.price;
      total += lineTotal;

      orderItemsPayload.push({
        productId: product.id,
        sellerId: product.sellerId,
        quantity,
        unitPrice: product.price,
        lineStatus: 'pending',
      });
    }

    if (!orderItemsPayload.length) {
      return res.status(400).json({
        success: false,
        message: 'No valid items to create order',
        data: {},
      });
    }

    // creăm comanda + liniile într-un singur pas
    const order = await Order.create(
      {
        customerId: req.userId,
        total,
        status: 'pending',
        OrderItems: orderItemsPayload,
      },
      {
        include: [OrderItem],
      }
    );

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: order,
    });
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating order',
      data: error.message,
    });
  }
});

/**
 * GET /orders/:id
 */
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);

    if (isNaN(id)) {
      return res.status(400).json({ success: false, message: 'Order id is not valid', data: {} });
    }

    const order = await Order.findByPk(id, {
      include: [
        {
          model: OrderItem,
          include: [{ model: Product }],
        },
        {
          model: User,
          as: 'customer',
          attributes: ['id', 'name', 'email'],
        },
      ],
    });

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found', data: {} });
    }

    if (req.userRole !== 'admin' && order.customerId !== req.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not allowed to view this order',
        data: {},
      });
    }

    res.status(200).json({ success: true, message: 'Order found', data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error retrieving order', data: error.message });
  }
});

/**
 * PUT /orders/:id
 * - pentru admin (ex: schimbă statusul comenzii)
 */
router.put('/:id', verifyToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);

    if (isNaN(id)) {
      return res.status(400).json({ success: false, message: 'Order id is not valid', data: {} });
    }

    const order = await Order.findByPk(id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found', data: {} });
    }

    const updatedOrder = await order.update({
      ...req.body,
    });

    res.status(200).json({
      success: true,
      message: 'Order updated successfully',
      data: updatedOrder,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating order', data: error.message });
  }
});

/**
 * DELETE /orders/:id
 * - doar admin
 */
router.delete('/:id', verifyToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);

    if (isNaN(id)) {
      return res.status(400).json({ success: false, message: 'Order id is not valid', data: {} });
    }

    const order = await Order.findByPk(id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found', data: {} });
    }

    await order.destroy();

    res.status(200).json({
      success: true,
      message: 'Order successfully deleted',
      data: {},
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error deleting order', data: error.message });
  }
});

module.exports = router;
