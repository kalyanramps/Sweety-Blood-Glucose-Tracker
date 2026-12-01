const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates registration input and returns { valid, errors, data }.
 */
function validateRegisterInput(body = {}) {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!name) {
    return { valid: false, error: 'Name is required' };
  }
  if (name.length > 100) {
    return { valid: false, error: 'Name must be 100 characters or fewer' };
  }

  if (!email || !EMAIL_REGEX.test(email)) {
    return { valid: false, error: 'A valid email address is required' };
  }
  if (email.length > 255) {
    return { valid: false, error: 'Email must be 255 characters or fewer' };
  }

  if (!password || password.trim().length === 0) {
    return { valid: false, error: 'Password is required' };
  }
  if (password.length < 6) {
    return { valid: false, error: 'Password must be at least 6 characters long' };
  }
  if (password.length > 128) {
    return { valid: false, error: 'Password must be 128 characters or fewer' };
  }

  return {
    valid: true,
    data: { name, email, password },
  };
}

/**
 * Validates login input and returns { valid, error, data }.
 */
function validateLoginInput(body = {}) {
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!email || !EMAIL_REGEX.test(email)) {
    return { valid: false, error: 'A valid email address is required' };
  }
  if (!password) {
    return { valid: false, error: 'Password is required' };
  }

  return {
    valid: true,
    data: { email, password },
  };
}

module.exports = {
  validateRegisterInput,
  validateLoginInput,
};
