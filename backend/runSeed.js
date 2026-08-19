import fs from 'fs';
import pool from './config/db_mysql2.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runSeed() {
  try {
    const seedPath = path.resolve(__dirname, '../database/seed.sql');
    const seed = fs.readFileSync(seedPath, 'utf8');
    
    // We already have multipleStatements: true in pool
    const connection = await pool.getConnection();
    console.log('Connected. Running seed.sql...');
    await connection.query(seed);
    console.log('Seed executed successfully!');
    connection.release();
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

runSeed();
