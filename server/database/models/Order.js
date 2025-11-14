const sequelize = require('../sequelize');
const { DataTypes } = require('sequelize');

const Order = sequelize.define('Order', {
  id: { 
    type: DataTypes.INTEGER, 
    autoIncrement: true, 
    primaryKey: true 
  },

  customerId: { 
    type: DataTypes.INTEGER, 
    allowNull: false 
  },

  total: { 
    type: DataTypes.DECIMAL(10, 2), 
    allowNull: false, 
    defaultValue: 0 
  },

  status: {
    type: DataTypes.ENUM(
      'pending',          // comandă creată
      'paid',             // a fost plătită
      'partial_shipped',  // unele produse au plecat
      'completed',        // totul livrat
      'cancelled'         // anulată
    ),
    allowNull: false,
    defaultValue: 'pending',
  },
}, {
  tableName: 'orders',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

module.exports = Order;
