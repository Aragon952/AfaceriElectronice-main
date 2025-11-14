// server/database/sequelize.js
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: 'database/db.sqlite',
  logging: false,
});

module.exports = sequelize;
