import { initDB } from '../config/db_sqlite.js';

const run = async () => {
  await initDB();
  console.log('Database initialized successfully with SQL!');
  process.exit(0);
};

run();
