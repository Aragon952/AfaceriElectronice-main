// server/database/models/index.js
const User = require('./User');
const Product = require('./Product');
const Order = require('./Order');
const OrderItem = require('./OrderItem');

// Asocieri
User.hasMany(Product, { foreignKey: 'sellerId' });
Product.belongsTo(User, { as: 'seller', foreignKey: 'sellerId' });

User.hasMany(Order, { foreignKey: 'customerId' });
Order.belongsTo(User, { as: 'customer', foreignKey: 'customerId' });

Order.hasMany(OrderItem, { foreignKey: 'orderId' });
OrderItem.belongsTo(Order, { foreignKey: 'orderId' });

Product.hasMany(OrderItem, { foreignKey: 'productId' });
OrderItem.belongsTo(Product, { foreignKey: 'productId' });

User.hasMany(OrderItem, { foreignKey: 'sellerId' });
OrderItem.belongsTo(User, { as: 'seller', foreignKey: 'sellerId' });

// 🔥 Exportă modelele individual
module.exports = { User, Product, Order, OrderItem };
