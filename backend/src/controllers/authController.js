const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { getJwtSecret, USER_PUBLIC_COLUMNS } = require('../middleware/auth');
const {
  validateProfileFields,
  validateRegisterInput,
  validateLoginInput,
} = require('../utils/validation');

const SALT_ROUNDS = 10;

function signToken(userId) {
  return jwt.sign({ userId }, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

async function register(req, res, next) {
  try {
    const validation = validateRegisterInput(req.body);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    const { name, email, phone, date_of_birth, gender, password } =
      validation.data;

    // Check if an account already exists with this email
    const existing = await db.query('SELECT id FROM users WHERE email = $1', [
      email,
    ]);
    if (existing.rows.length > 0) {
      return res
        .status(409)
        .json({ error: 'An account with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    const result = await db.query(
      `INSERT INTO users (name, email, phone, date_of_birth, gender, password_hash)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING ${USER_PUBLIC_COLUMNS}`,
      [name, email, phone, date_of_birth, gender, passwordHash]
    );

    const user = result.rows[0];
    const token = signToken(user.id);

    return res.status(201).json({ token, user });
  } catch (err) {
    // Handle race-condition duplicate email error from PostgreSQL
    if (err.code === '23505') {
      return res
        .status(409)
        .json({ error: 'An account with this email already exists' });
    }
    return next(err);
  }
}

async function login(req, res, next) {
  try {
    const validation = validateLoginInput(req.body);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    const { email, password } = validation.data;

    const result = await db.query(
      `SELECT ${USER_PUBLIC_COLUMNS}, password_hash
       FROM users
       WHERE email = $1`,
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const userRow = result.rows[0];
    const passwordMatches = await bcrypt.compare(
      password,
      userRow.password_hash
    );

    if (!passwordMatches) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const user = {
      id: userRow.id,
      name: userRow.name,
      email: userRow.email,
      phone: userRow.phone,
      date_of_birth: userRow.date_of_birth,
      gender: userRow.gender,
      created_at: userRow.created_at,
    };

    const token = signToken(user.id);

    return res.json({ token, user });
  } catch (err) {
    return next(err);
  }
}

function getMe(req, res) {
  return res.json({ user: req.user });
}

async function updateMe(req, res, next) {
  try {
    const validation = validateProfileFields(req.body);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    const { name, phone, date_of_birth, gender } = validation.data;

    const result = await db.query(
      `UPDATE users
       SET name = $1,
           phone = $2,
           date_of_birth = $3,
           gender = $4
       WHERE id = $5
       RETURNING ${USER_PUBLIC_COLUMNS}`,
      [name, phone, date_of_birth, gender, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User account not found' });
    }

    return res.json({ user: result.rows[0] });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  register,
  login,
  getMe,
  updateMe,
};
