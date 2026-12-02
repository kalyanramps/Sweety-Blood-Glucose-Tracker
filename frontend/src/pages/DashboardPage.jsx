import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  createReading,
  deleteReading,
  fetchReadings,
  updateReading,
} from '../api/client';
import ReadingForm from '../components/ReadingForm';
import ReadingList from '../components/ReadingList';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getTodayDateString } from '../utils/constants';

export default function DashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [editingReading, setEditingReading] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const numericValues = readings.map((reading) => Number(reading.value)).filter(Number.isFinite);
  const averageValue = numericValues.length
    ? (numericValues.reduce((sum, value) => sum + value, 0) / numericValues.length).toFixed(1)
    : '—';
  const selectedDay = filterDate || getTodayDateString();
  const selectedDayCount = readings.filter((reading) => String(reading.reading_date).slice(0, 10) === selectedDay).length;
  const latestReading = readings[0];

  const loadReadings = useCallback(async (dateFilter, pageNumber) => {
    try {
      setLoading(true);
      setListError('');
      const data = await fetchReadings(dateFilter, pageNumber, 20);
      setReadings(data.readings || []);
      setPagination(data.pagination || { page: pageNumber, limit: 20, total: (data.readings || []).length, totalPages: 1 });
    } catch (err) {
      setListError(err.message || 'Failed to load readings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReadings(filterDate, page);
  }, [filterDate, page, loadReadings]);

  async function handleSaveReading(payload) {
    if (editingReading) {
      await updateReading(editingReading.id, payload);
      setEditingReading(null);
      showToast('Reading updated successfully.');
    } else {
      await createReading(payload);
      showToast('Reading added successfully.');
    }

    if (!editingReading) {
      setPage(1);
      await loadReadings(filterDate, 1);
    } else {
      await loadReadings(filterDate, page);
    }
  }

  function handleEditClick(reading) {
    setEditingReading(reading);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleDeleteReading(reading) {
    const confirmed = window.confirm(
      `Delete ${reading.time_slot} reading (${reading.value} mg/dL) on ${reading.reading_date}?`
    );
    if (!confirmed) return;

    try {
      setDeletingId(reading.id);
      setListError('');
      await deleteReading(reading.id);
      if (editingReading?.id === reading.id) {
        setEditingReading(null);
      }
      showToast('Reading deleted.');
      if (readings.length === 1 && page > 1) {
        setPage((currentPage) => Math.max(1, currentPage - 1));
      } else {
        await loadReadings(filterDate, page);
      }
    } catch (err) {
      setListError(err.message || 'Failed to delete reading.');
      showToast(err.message || 'Failed to delete reading.', 'error');
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main className="page-container stack">
      <section className="card">
        <div className="section-header">
          <div>
            <h1>Readings Dashboard</h1>
            <p className="muted-text-tight">
              Welcome, <strong>{user?.name}</strong>. Log and manage your daily
              blood glucose readings.
            </p>
          </div>
          <Link to="/profile" className="btn btn-secondary btn-sm">
            Edit Profile
          </Link>
        </div>

        <div className="profile-grid">
          <div className="profile-item">
            <span className="profile-label">Email</span>
            <span className="profile-value">{user?.email || '—'}</span>
          </div>
          <div className="profile-item">
            <span className="profile-label">Phone</span>
            <span className="profile-value">{user?.phone || '—'}</span>
          </div>
          <div className="profile-item">
            <span className="profile-label">Date of Birth</span>
            <span className="profile-value">{user?.date_of_birth || '—'}</span>
          </div>
          <div className="profile-item">
            <span className="profile-label">Gender</span>
            <span className="profile-value">{user?.gender || '—'}</span>
          </div>
        </div>
      </section>

      <section className="dashboard-summary" aria-label="Reading overview">
        <article className="summary-card dashboard-stat-card">
          <span className="dashboard-stat-icon" aria-hidden="true">📋</span>
          <span className="summary-label">Readings shown</span>
          <strong className="summary-value">{readings.length}</strong>
          <span className="dashboard-stat-note">In the current view</span>
        </article>
        <article className="summary-card dashboard-stat-card">
          <span className="dashboard-stat-icon" aria-hidden="true">📅</span>
          <span className="summary-label">{filterDate ? 'Selected-day readings' : "Today's readings"}</span>
          <strong className="summary-value">{selectedDayCount}</strong>
          <span className="dashboard-stat-note">{filterDate ? 'On the selected date' : 'Logged today'}</span>
        </article>
        <article className="summary-card dashboard-stat-card">
          <span className="dashboard-stat-icon" aria-hidden="true">📈</span>
          <span className="summary-label">Average glucose</span>
          <strong className="summary-value">{averageValue}</strong>
          <span className="dashboard-stat-note">mg/dL · Current view</span>
        </article>
        <article className="summary-card dashboard-stat-card">
          <span className="dashboard-stat-icon" aria-hidden="true">💧</span>
          <span className="summary-label">Latest reading</span>
          <strong className="summary-value">{latestReading ? `${latestReading.value}` : '—'}</strong>
          <span className="dashboard-stat-note">{latestReading ? 'mg/dL' : 'No readings yet'}</span>
        </article>
      </section>

      <ReadingForm
        editingReading={editingReading}
        onSubmit={handleSaveReading}
        onCancelEdit={() => setEditingReading(null)}
      />

      <ReadingList
        readings={readings}
        loading={loading}
        error={listError}
        filterDate={filterDate}
        onFilterDateChange={(date) => { setFilterDate(date); setPage(1); }}
        pagination={pagination}
        onPageChange={setPage}
        onEdit={handleEditClick}
        onDelete={handleDeleteReading}
        deletingId={deletingId}
      />
    </main>
  );
}
