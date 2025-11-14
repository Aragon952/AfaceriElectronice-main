const sequelize = require('../sequelize');
const { DataTypes } = require('sequelize');

const Product = sequelize.define('Product', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },

  name: { 
    type: DataTypes.STRING, 
    allowNull: false, 
    validate: { len: [3, 255] } 
  },

  description: { 
    type: DataTypes.TEXT 
  },

  price: { 
    type: DataTypes.DECIMAL(10, 2), 
    allowNull: false, 
    defaultValue: 0, 
    validate: { min: 0 } 
  },

  category: {
    type: DataTypes.STRING,
    allowNull: false, 
    defaultValue: 'Other',
  },

  image: { 
    type: DataTypes.STRING 
  },

  stock: { 
    type: DataTypes.INTEGER, 
    allowNull: false, 
    defaultValue: 0, 
    validate: { min: 0 } 
  },

  sellerId: { 
    type: DataTypes.INTEGER, 
    allowNull: false 
  },
}, {
  tableName: 'products',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

module.exports = Product;
