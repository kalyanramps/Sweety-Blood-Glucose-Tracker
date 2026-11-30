const { Pool } = require('pg');
require('dotenv').config();

if (!process.env.DATABASE_URL) {
  throw new Error(
    'DATABASE_URL is not set. Copy backend/.env.example to backend/.env and add your PostgreSQL connection string.'
  );
}

// A Pool manages reusable connections to PostgreSQL instead of opening a new one per query.
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

/**
 * Helper to run parameterized SQL queries safely (prevents SQL injection).
 */
function query(text, params) {
  return pool.query(text, params);
}

/**
 * Simple connectivity check against PostgreSQL.
 */
async function testConnection() {
  const result = await pool.query('SELECT NOW() AS current_time');
  return result.rows[0];
}

module.exports = {
  pool,
  query,
  testConnection,
};
