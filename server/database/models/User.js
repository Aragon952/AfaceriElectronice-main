// server/database/models/User.js
const sequelize = require('../sequelize');
const { DataTypes } = require('sequelize');

const User = sequelize.define('User', {
  id: { 
    type: DataTypes.INTEGER, 
    autoIncrement: true, 
    primaryKey: true 
  },

  name: { 
    type: DataTypes.STRING, 
    allowNull: false 
  },

  email: { 
    type: DataTypes.STRING, 
    allowNull: false, 
    unique: true, 
    validate: { isEmail: true } 
  },

  password: { 
    type: DataTypes.STRING, 
    allowNull: false 
  },

  role: { 
    type: DataTypes.ENUM('customer', 'seller', 'admin'), 
    allowNull: false, 
    defaultValue: 'customer' 
  },
}, {
  tableName: 'users',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

module.exports = User;
