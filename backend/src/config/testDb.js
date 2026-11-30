const { pool, testConnection } = require('./db');

async function run() {
  try {
    const row = await testConnection();
    console.log('Database connection successful! Server time:', row.current_time);
  } catch (error) {
    console.error('Database connection failed:', error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

run();
