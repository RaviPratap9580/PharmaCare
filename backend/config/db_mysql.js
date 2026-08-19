import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';
dotenv.config();

// Initialize Sequelize with MySQL connection pool
const sequelize = new Sequelize(
  process.env.MYSQL_DATABASE || 'pharmeasy_db',
  process.env.MYSQL_USER || 'root',
  process.env.MYSQL_PASSWORD || '',
  {
    host: process.env.MYSQL_HOST || 'localhost',
    port: process.env.MYSQL_PORT || 3306,
    dialect: 'mysql',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: {
      max: 10,      // Maximum number of connection in pool
      min: 0,       // Minimum number of connection in pool
      acquire: 30000, // Maximum time (in ms) to acquire connection before throwing error
      idle: 10000   // Maximum time (in ms) connection can be idle before being released
    },
    define: {
      timestamps: true,
      underscored: true, // Use snake_case for DB columns, camelCase in Node.js
    }
  }
);

export const connectMySQL = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ MySQL Database connected successfully via Sequelize ORM.');
  } catch (error) {
    console.error('❌ Unable to connect to the MySQL database:', error.message);
    process.exit(1);
  }
};

export default sequelize;
