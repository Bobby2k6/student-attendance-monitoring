import { Pool } from 'pg';

const pool = new Pool({
  connectionString: 'postgresql://postgres:bobby@localhost:5432/attendance',
  ssl: false, // <-- Disable SSL for local DB
});

export { pool };
