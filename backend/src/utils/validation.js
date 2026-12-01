const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const ALLOWED_SLOTS = [
  'Morning',
  'After breakfast',
  'After lunch',
  'After dinner',
];

function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function isValidCalendarDate(dateStr) {
  if (typeof dateStr !== 'string' || !DATE_REGEX.test(dateStr)) {
    return false;
  }
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function parsePositiveId(rawId) {
  if (typeof rawId !== 'string' || !/^\d+$/.test(rawId)) {
    return null;
  }
  const id = Number(rawId);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

/**
 * Validates registration input and returns { valid, error, data }.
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

/**
 * Validates create/update glucose reading input.
 */
function validateReadingInput(body = {}) {
  const readingDate =
    typeof body.reading_date === 'string' ? body.reading_date.trim() : '';
  const timeSlot =
    typeof body.time_slot === 'string' ? body.time_slot.trim() : '';
  const rawValue = body.value;

  if (!isValidCalendarDate(readingDate)) {
    return {
      valid: false,
      error: 'A valid reading_date in YYYY-MM-DD format is required',
    };
  }

  if (readingDate > getTodayDateString()) {
    return { valid: false, error: 'Future dates are not allowed' };
  }

  if (!ALLOWED_SLOTS.includes(timeSlot)) {
    return {
      valid: false,
      error: `time_slot must be one of: ${ALLOWED_SLOTS.join(', ')}`,
    };
  }

  let value = null;
  if (typeof rawValue === 'number' && Number.isInteger(rawValue)) {
    value = rawValue;
  } else if (typeof rawValue === 'string' && /^\d+$/.test(rawValue.trim())) {
    value = Number(rawValue.trim());
  }

  if (value === null || !Number.isSafeInteger(value) || value < 40 || value > 600) {
    return {
      valid: false,
      error: 'Glucose value must be a whole number between 40 and 600 mg/dL',
    };
  }

  return {
    valid: true,
    data: {
      reading_date: readingDate,
      time_slot: timeSlot,
      value,
    },
  };
}

module.exports = {
  ALLOWED_SLOTS,
  getTodayDateString,
  isValidCalendarDate,
  parsePositiveId,
  validateRegisterInput,
  validateLoginInput,
  validateReadingInput,
};
