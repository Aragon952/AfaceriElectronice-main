const sequelize = require('./sequelize');
const models = require('./models');

sequelize.sync({ alter: true })
  .then(() => console.log('Database synchronized successfully'))
  .catch(err => console.error(err));

module.exports = { sequelize, models };
  