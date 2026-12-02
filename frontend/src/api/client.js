const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const TOKEN_KEY = 'sweety_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearStoredToken() {
  localStorage.removeItem(TOKEN_KEY);
}

/**
 * Shared fetch wrapper that attaches the JWT token (if present)
 * and throws a readable Error when the server returns an error status.
 */
export async function apiRequest(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.error || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  return data;
}

export function registerUser({
  name,
  email,
  phone,
  date_of_birth,
  gender,
  password,
  confirmPassword,
}) {
  return apiRequest('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name,
      email,
      phone,
      date_of_birth,
      gender,
      password,
      confirmPassword,
    }),
  });
}

export function loginUser({ email, password }) {
  return apiRequest('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function fetchCurrentUser() {
  return apiRequest('/api/auth/me');
}

export function updateProfile({ name, phone, date_of_birth, gender }) {
  return apiRequest('/api/auth/me', {
    method: 'PUT',
    body: JSON.stringify({ name, phone, date_of_birth, gender }),
  });
}

export function fetchReadings(date = '', page = 1, limit = 20) {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (date) params.set('date', date);
  return apiRequest(`/api/readings?${params.toString()}`);
}

export function createReading({ reading_date, time_slot, value }) {
  return apiRequest('/api/readings', {
    method: 'POST',
    body: JSON.stringify({ reading_date, time_slot, value }),
  });
}

export function updateReading(id, { reading_date, time_slot, value }) {
  return apiRequest(`/api/readings/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ reading_date, time_slot, value }),
  });
}

export function deleteReading(id) {
  return apiRequest(`/api/readings/${id}`, {
    method: 'DELETE',
  });
}

export function fetchDailyReport(date = '') {
  const query = date ? `?date=${encodeURIComponent(date)}` : '';
  return apiRequest(`/api/reports/daily${query}`);
}

export function fetchMonthToDateReport(date = '') {
  const query = date ? `?date=${encodeURIComponent(date)}` : '';
  return apiRequest(`/api/reports/month-to-date${query}`);
}

export function fetchPreviousMonthReport() {
  return apiRequest('/api/reports/previous-month');
}
