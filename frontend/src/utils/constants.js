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
