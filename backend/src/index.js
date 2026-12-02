const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { getJwtSecret } = require('./middleware/auth');
const authRoutes = require('./routes/authRoutes');
const readingsRoutes = require('./routes/readingsRoutes');
const reportsRoutes = require('./routes/reportsRoutes');

// Ensure required secrets are configured on startup
getJwtSecret();

const app = express();
const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

// Allow requests from the React frontend
app.use(
  cors({
    origin: CLIENT_URL,
  })
);


// Parse incoming JSON request bodies
app.use(express.json());

// Basic health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'sweety-backend',
    timestamp: new Date().toISOString(),
  });
});


// Authentication, readings & reports routes
app.use('/api/auth', authRoutes);
app.use('/api/readings', readingsRoutes);
app.use('/api/reports', reportsRoutes);


// Fallback for unknown routes
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});


// Global error handler
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON request body' });
  }
  console.error('Unhandled error:', err);
  return res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Sweety backend listening on http://localhost:${PORT}`);
});
