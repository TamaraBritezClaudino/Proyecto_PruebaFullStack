const Sequelize = require('sequelize')

const sequelize = new Sequelize('repaso', 'root', '', {
  host: 'localhost',
  dialect: 'mysql',
  logging: false
});

module.exports = sequelize