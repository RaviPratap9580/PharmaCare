import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create connection pool without database first to create it if it doesn't exist
const poolInit = mysql.createPool({
  host: process.env.MYSQL_HOST || 'localhost',
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  multipleStatements: true
});

const pool = mysql.createPool({
  host: process.env.MYSQL_HOST || 'localhost',
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DATABASE || 'pharmeasy_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  multipleStatements: true
});

export let isDbConnected = false;

export const initDB = async () => {
  try {
    const connectionInit = await poolInit.getConnection();
    await connectionInit.query(`CREATE DATABASE IF NOT EXISTS ${process.env.MYSQL_DATABASE || 'pharmeasy_db'}`);
    connectionInit.release();

    const connection = await pool.getConnection();
    console.log('✅ MySQL Database connected successfully.');
    isDbConnected = true;

    const [rows] = await connection.query("SHOW TABLES LIKE 'users'");
    if (rows.length === 0) {
      console.log('Initializing schema and seeds...');
      const schemaPath = path.join(__dirname, '../database/schema.sql');
      const seedPath = path.join(__dirname, '../database/seed.sql');
      
      if (fs.existsSync(schemaPath) && fs.existsSync(seedPath)) {
        const schema = fs.readFileSync(schemaPath, 'utf8');
        const seed = fs.readFileSync(seedPath, 'utf8');

        await connection.query(schema);
        console.log('✅ Schema imported successfully.');
        
        await connection.query(seed);
        console.log('✅ Seed data imported successfully.');
      } else {
        console.warn('⚠️ Schema or seed file missing, skipping initialization.');
      }
    }

    connection.release();
    return true;
  } catch (error) {
    console.error('❌ Unable to connect to the MySQL database. Starting without DB connection.', error.code, error.message);
    isDbConnected = false;
    return false;
  }
};

export default pool;
