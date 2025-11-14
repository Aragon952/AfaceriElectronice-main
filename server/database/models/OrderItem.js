const sequelize = require('../sequelize');
const { DataTypes } = require('sequelize');

const OrderItem = sequelize.define('OrderItem', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },

  orderId: { type: DataTypes.INTEGER, allowNull: false },
  productId: { type: DataTypes.INTEGER, allowNull: false },
  sellerId: { type: DataTypes.INTEGER, allowNull: false },

  quantity: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },

  unitPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: false },

  lineStatus: {
    type: DataTypes.ENUM('pending', 'accepted', 'packed', 'shipped', 'delivered', 'cancelled'),
    allowNull: false,
    defaultValue: 'pending',
  },
}, {
  tableName: 'order_items',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

module.exports = OrderItem;
