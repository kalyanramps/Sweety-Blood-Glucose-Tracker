const jwt = require('jsonwebtoken');
const db = require('../config/db');

const USER_PUBLIC_COLUMNS = `
  id,
  name,
  email,
  phone,
  TO_CHAR(date_of_birth, 'YYYY-MM-DD') AS date_of_birth,
  gender,
  created_at
`;

function getJwtSecret() {
  if (!process.env.JWT_SECRET) {
    throw new Error(
      'JWT_SECRET is not set. Add JWT_SECRET to backend/.env before starting the server.'
    );
  }
  return process.env.JWT_SECRET;
}

/**
 * Middleware that verifies the Bearer JWT from the Authorization header
 * and attaches the authenticated user to req.user.
 */
async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, getJwtSecret());
    } catch (err) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }

    const result = await db.query(
      `SELECT ${USER_PUBLIC_COLUMNS} FROM users WHERE id = $1`,
      [decoded.userId]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'User account no longer exists' });
    }

    req.user = result.rows[0];
    return next();
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  USER_PUBLIC_COLUMNS,
  getJwtSecret,
  requireAuth,
};
