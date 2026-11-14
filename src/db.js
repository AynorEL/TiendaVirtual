// Conexión a MySQL/MariaDB. Credenciales desde variables de entorno (.env.local)
// con valores por defecto de XAMPP para desarrollo.
const { Sequelize } = require('sequelize');

const globalParaCache = globalThis;

const sequelize =
  globalParaCache.__sequelizeTienda ||
  new Sequelize(
    process.env.DB_NAME || 'dbtiendavirtual',
    process.env.DB_USER || 'root',
    process.env.DB_PASS || '',
    {
      host: process.env.DB_HOST || '127.0.0.1',
      port: Number(process.env.DB_PORT || 3306),
      dialect: 'mysql',
      dialectModule: require('mysql2'),
      logging: false,
      dialectOptions: { charset: 'utf8mb4' },
    }
  );

// Evita abrir una conexión nueva en cada recarga del servidor de desarrollo
if (process.env.NODE_ENV !== 'production') globalParaCache.__sequelizeTienda = sequelize;

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('Conexión a la base de datos exitosa.');
  } catch (error) {
    console.error('No se pudo conectar a la base de datos:', error.message);
  }
};

module.exports = { sequelize, connectDB };
