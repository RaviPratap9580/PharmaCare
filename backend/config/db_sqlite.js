import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, '../database.sqlite');

let dbInstance = null;

export const initDB = async () => {
  try {
    dbInstance = await open({
      filename: dbPath,
      driver: sqlite3.Database
    });

    console.log('✅ SQLite Database connected successfully.');

    const tableCheck = await dbInstance.get("SELECT name FROM sqlite_master WHERE type='table' AND name='users'");
    if (!tableCheck) {
      console.log('Initializing schema and seeds...');
      const schemaPath = path.join(__dirname, '../database/schema_sqlite.sql');
      const seedPath = path.join(__dirname, '../database/seed.sql');
      
      const schema = fs.readFileSync(schemaPath, 'utf8');
      // seed.sql is MySQL specific, we will manually insert a few records or run basic inserts from it
      
      await dbInstance.exec(schema);
      console.log('✅ Schema imported successfully.');

      // Manual basic seed for SQLite
      await dbInstance.exec(`
        INSERT INTO roles (id, name, description) VALUES 
        (1, 'admin', 'System Administrator with full access'),
        (2, 'user', 'Standard customer account');

        INSERT INTO users (id, email, password_hash, status) VALUES 
        (1, 'admin@pharmeasy.local', '$2a$10$tbv46y6EON3O5pT9VdI3HOKJmHw8J0y8k9N0CqW2Y1b4sA0w3uGhe', 'active'),
        (2, 'john.doe@example.com', '$2a$10$tbv46y6EON3O5pT9VdI3HOKJmHw8J0y8k9N0CqW2Y1b4sA0w3uGhe', 'active');

        INSERT INTO user_roles (user_id, role_id) VALUES 
        (1, 1), (2, 2);

        INSERT INTO profiles (user_id, full_name, phone, gender, city, state) VALUES 
        (1, 'Super Admin', '1234567890', 'other', 'Mumbai', 'Maharashtra'),
        (2, 'John Doe', '9876543210', 'male', 'Delhi', 'Delhi');
      `);

      // Read seed.sql and extract medicines inserts
      const seedContent = fs.readFileSync(seedPath, 'utf8');
      const medicinesInsert = seedContent.match(/INSERT INTO medicines.*?VALUES[\s\S]*?;/);
      if (medicinesInsert) {
        // SQLite doesn't support the same escape sequences but this should be fine
        await dbInstance.exec(medicinesInsert[0].replace(/\\'/g, "''"));
      }
      
      console.log('✅ Seed data imported successfully.');
    }

    return dbInstance;
  } catch (error) {
    console.error('❌ Unable to connect to the SQLite database:', error.message);
    process.exit(1);
  }
};

// Wrapper around query to simulate mysql2/promise API
const pool = {
  query: async (sql, params = []) => {
    if (!dbInstance) {
        throw new Error("DB not initialized");
    }
    const isSelect = sql.trim().toUpperCase().startsWith('SELECT');
    if (isSelect) {
        const rows = await dbInstance.all(sql.replace(/\?/g, '?'), params);
        return [rows]; // Match mysql2 return signature [rows, fields]
    } else {
        const result = await dbInstance.run(sql.replace(/\?/g, '?'), params);
        return [{ insertId: result.lastID, affectedRows: result.changes }];
    }
  },
  getConnection: async () => {
    return {
      query: pool.query,
      beginTransaction: async () => await dbInstance.run('BEGIN TRANSACTION'),
      commit: async () => await dbInstance.run('COMMIT'),
      rollback: async () => await dbInstance.run('ROLLBACK'),
      release: () => {}
    }
  }
};

export default pool;
