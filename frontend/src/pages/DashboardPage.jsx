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

export default function DashboardPage() {
  const { user } = useAuth();

  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [editingReading, setEditingReading] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const loadReadings = useCallback(async (dateFilter) => {
    try {
      setLoading(true);
      setListError('');
      const data = await fetchReadings(dateFilter);
      setReadings(data.readings || []);
    } catch (err) {
      setListError(err.message || 'Failed to load readings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReadings(filterDate);
  }, [filterDate, loadReadings]);

  async function handleSaveReading(payload) {
    setSuccessMessage('');

    if (editingReading) {
      await updateReading(editingReading.id, payload);
      setEditingReading(null);
      setSuccessMessage('Reading updated successfully.');
    } else {
      await createReading(payload);
      setSuccessMessage('Reading added successfully.');
    }

    await loadReadings(filterDate);
  }

  function handleEditClick(reading) {
    setSuccessMessage('');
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
      setSuccessMessage('');
      await deleteReading(reading.id);
      if (editingReading?.id === reading.id) {
        setEditingReading(null);
      }
      setSuccessMessage('Reading deleted.');
      await loadReadings(filterDate);
    } catch (err) {
      setListError(err.message || 'Failed to delete reading.');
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

      {successMessage && (
        <div className="alert alert-success">{successMessage}</div>
      )}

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
        onFilterDateChange={setFilterDate}
        onEdit={handleEditClick}
        onDelete={handleDeleteReading}
        deletingId={deletingId}
      />
    </main>
  );
}
