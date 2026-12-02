export const GENDER_OPTIONS = [
  'Male',
  'Female',
  'Other',
  'Prefer not to say',
];

const PHONE_REGEX = /^[+\d][\d\s()-]{6,19}$/;

export function getYesterdayDateString() {
  const date = new Date();
  date.setDate(date.getDate() - 1);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function validateProfileForm({ name, phone, date_of_birth, gender }) {
  const trimmedName = String(name ?? '').trim();
  const trimmedPhone = String(phone ?? '').trim();
  const phoneDigits = trimmedPhone.replace(/\D/g, '');

  if (!trimmedName) {
    return 'Full name is required.';
  }
  if (trimmedName.length > 100) {
    return 'Full name must be 100 characters or fewer.';
  }

  if (
    !trimmedPhone ||
    !PHONE_REGEX.test(trimmedPhone) ||
    phoneDigits.length < 10 ||
    phoneDigits.length > 15 ||
    trimmedPhone.length > 20
  ) {
    return 'Please enter a valid phone number (10 to 15 digits).';
  }

  if (!date_of_birth) {
    return 'Date of birth is required.';
  }
  if (date_of_birth >= getTodayDateString() || date_of_birth < '1900-01-01') {
    return 'Date of birth must be a valid past date.';
  }

  if (!GENDER_OPTIONS.includes(gender)) {
    return 'Please select your gender.';
  }

  return null;
}

export const TIME_SLOTS = [
  'Morning',
  'After breakfast',
  'After lunch',
  'After dinner',
];

export const SLOT_UNLOCK_HOURS = {
  Morning: 0,
  'After breakfast': 8,
  'After lunch': 12,
  'After dinner': 19,
};

export function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getAvailableSlotsForDate(dateStr, now = new Date()) {
  if (!dateStr || dateStr < getTodayDateString()) {
    return TIME_SLOTS;
  }
  if (dateStr > getTodayDateString()) {
    return [];
  }
  const currentHour = now.getHours();
  return TIME_SLOTS.filter((slot) => currentHour >= SLOT_UNLOCK_HOURS[slot]);
}

export function formatDisplayDate(dateStr) {
  if (!dateStr) return '—';
  const date = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function validateReadingForm({ reading_date, time_slot, value }) {
  if (!reading_date) {
    return 'Please select a date.';
  }

  if (reading_date > getTodayDateString()) {
    return 'Future dates are not allowed.';
  }

  if (!TIME_SLOTS.includes(time_slot)) {
    return 'Please select a valid time slot.';
  }

  const availableSlots = getAvailableSlotsForDate(reading_date);
  if (!availableSlots.includes(time_slot)) {
    return `${time_slot} slot is not available yet for today.`;
  }

  const trimmedValue = String(value ?? '').trim();
  if (!/^\d+$/.test(trimmedValue)) {
    return 'Glucose value must be a whole number (no decimals).';
  }

  const numericValue = Number(trimmedValue);
  if (numericValue < 40 || numericValue > 600) {
    return 'Glucose value must be between 40 and 600 mg/dL.';
  }

  return null;
}
