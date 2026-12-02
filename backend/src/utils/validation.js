
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+\d][\d\s()-]{6,19}$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const ALLOWED_GENDERS = [
  'Male',
  'Female',
  'Other',
  'Prefer not to say',
];

const ALLOWED_SLOTS = [
  'Morning',
  'After breakfast',
  'After lunch',
  'After dinner',
];

const SLOT_UNLOCK_HOURS = {
  Morning: 0,
  'After breakfast': 8,
  'After lunch': 12,
  'After dinner': 19,
};

// Always calculate date and hour using Indian Standard Time.
function getIndiaDateTimeParts(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);

  return Object.fromEntries(
    parts
      .filter((part) => part.type !== 'literal')
      .map((part) => [part.type, part.value])
  );
}

function getTodayDateString() {
  const { year, month, day } = getIndiaDateTimeParts();

  return `${year}-${month}-${day}`;
}

function getAvailableSlotsForDate(dateStr, now = new Date()) {
  if (dateStr < getTodayDateString()) {
    return ALLOWED_SLOTS;
  }

  const { hour } = getIndiaDateTimeParts(now);
  const currentHour = Number(hour);

  return ALLOWED_SLOTS.filter(
    (slot) => currentHour >= SLOT_UNLOCK_HOURS[slot]
  );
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
 * Shared profile fields validator (name, phone, date_of_birth, gender).
 * Used by both registration and profile update.
 */
function validateProfileFields(body = {}) {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  const dateOfBirth =
    typeof body.date_of_birth === 'string'
      ? body.date_of_birth.trim()
      : '';
  const gender = typeof body.gender === 'string' ? body.gender.trim() : '';

  if (!name) {
    return { valid: false, error: 'Full name is required' };
  }

  if (name.length > 100) {
    return {
      valid: false,
      error: 'Full name must be 100 characters or fewer',
    };
  }

  const phoneDigits = phone.replace(/\D/g, '');

  if (
    !phone ||
    !PHONE_REGEX.test(phone) ||
    phoneDigits.length < 10 ||
    phoneDigits.length > 15 ||
    phone.length > 20
  ) {
    return {
      valid: false,
      error: 'Please enter a valid phone number (10 to 15 digits)',
    };
  }

  if (!isValidCalendarDate(dateOfBirth)) {
    return {
      valid: false,
      error: 'Please enter a valid date of birth (YYYY-MM-DD)',
    };
  }

  if (
    dateOfBirth >= getTodayDateString() ||
    dateOfBirth < '1900-01-01'
  ) {
    return {
      valid: false,
      error: 'Date of birth must be in the past (from 1900 onward)',
    };
  }

  if (!ALLOWED_GENDERS.includes(gender)) {
    return {
      valid: false,
      error: `Gender must be one of: ${ALLOWED_GENDERS.join(', ')}`,
    };
  }

  return {
    valid: true,
    data: {
      name,
      phone,
      date_of_birth: dateOfBirth,
      gender,
    },
  };
}

/**
 * Validates registration input and returns { valid, error, data }.
 */
function validateRegisterInput(body = {}) {
  const profileValidation = validateProfileFields(body);

  if (!profileValidation.valid) {
    return profileValidation;
  }

  const email =
    typeof body.email === 'string'
      ? body.email.trim().toLowerCase()
      : '';

  const password =
    typeof body.password === 'string' ? body.password : '';

  const confirmPassword =
    typeof body.confirmPassword === 'string'
      ? body.confirmPassword
      : '';

  if (!email || !EMAIL_REGEX.test(email)) {
    return {
      valid: false,
      error: 'A valid email address is required',
    };
  }

  if (email.length > 255) {
    return {
      valid: false,
      error: 'Email must be 255 characters or fewer',
    };
  }

  if (!password || password.trim().length === 0) {
    return { valid: false, error: 'Password is required' };
  }

  if (password.length < 6) {
    return {
      valid: false,
      error: 'Password must be at least 6 characters long',
    };
  }

  if (password.length > 128) {
    return {
      valid: false,
      error: 'Password must be 128 characters or fewer',
    };
  }

  if (!confirmPassword) {
    return {
      valid: false,
      error: 'Please confirm your password',
    };
  }

  if (password !== confirmPassword) {
    return { valid: false, error: 'Passwords do not match' };
  }

  return {
    valid: true,
    data: {
      ...profileValidation.data,
      email,
      password,
    },
  };
}

/**
 * Validates login input and returns { valid, error, data }.
 */
function validateLoginInput(body = {}) {
  const email =
    typeof body.email === 'string'
      ? body.email.trim().toLowerCase()
      : '';

  const password =
    typeof body.password === 'string' ? body.password : '';

  if (!email || !EMAIL_REGEX.test(email)) {
    return {
      valid: false,
      error: 'A valid email address is required',
    };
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
    typeof body.reading_date === 'string'
      ? body.reading_date.trim()
      : '';

  const timeSlot =
    typeof body.time_slot === 'string'
      ? body.time_slot.trim()
      : '';

  const rawValue = body.value;

  if (!isValidCalendarDate(readingDate)) {
    return {
      valid: false,
      error: 'A valid reading_date in YYYY-MM-DD format is required',
    };
  }

  if (readingDate > getTodayDateString()) {
    return {
      valid: false,
      error: 'Future dates are not allowed',
    };
  }

  if (!ALLOWED_SLOTS.includes(timeSlot)) {
    return {
      valid: false,
      error: `time_slot must be one of: ${ALLOWED_SLOTS.join(', ')}`,
    };
  }

  const availableSlots = getAvailableSlotsForDate(readingDate);

  if (!availableSlots.includes(timeSlot)) {
    return {
      valid: false,
      error: `${timeSlot} slot is not available yet for today`,
    };
  }

  let value = null;

  if (typeof rawValue === 'number' && Number.isInteger(rawValue)) {
    value = rawValue;
  } else if (
    typeof rawValue === 'string' &&
    /^\d+$/.test(rawValue.trim())
  ) {
    value = Number(rawValue.trim());
  }

  if (
    value === null ||
    !Number.isSafeInteger(value) ||
    value < 40 ||
    value > 600
  ) {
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
  ALLOWED_GENDERS,
  ALLOWED_SLOTS,
  getAvailableSlotsForDate,
  getTodayDateString,
  isValidCalendarDate,
  parsePositiveId,
  validateProfileFields,
  validateRegisterInput,
  validateLoginInput,
  validateReadingInput,
};
