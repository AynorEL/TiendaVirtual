const { Sequelize } = require('sequelize');

// Credenciales desde variables de entorno (Docker/hosting); si no existen, los valores típicos de XAMPP.
const sequelize = new Sequelize(
  process.env.DB_NAME || 'dbtiendavirtual',
  process.env.DB_USER || 'root',
  process.env.DB_PASS || '',
  {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    dialect: 'mysql',
    logging: false,
  }
);

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('Conexión a la base de datos exitosa.');
  } catch (error) {
    console.error('No se pudo conectar a la base de datos:', error);
  }
};

module.exports = { sequelize, connectDB };
