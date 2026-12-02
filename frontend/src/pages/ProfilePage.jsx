import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  GENDER_OPTIONS,
  formatDisplayDate,
  getYesterdayDateString,
  validateProfileForm,
} from '../utils/constants';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [gender, setGender] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
      setDateOfBirth(user.date_of_birth || '');
      setGender(user.gender || '');
    }
  }, [user]);

  function startEditing() {
    setError('');
    setSuccess('');
    setName(user?.name || '');
    setPhone(user?.phone || '');
    setDateOfBirth(user?.date_of_birth || '');
    setGender(user?.gender || '');
    setIsEditing(true);
  }

  function cancelEditing() {
    setError('');
    setIsEditing(false);
    setName(user?.name || '');
    setPhone(user?.phone || '');
    setDateOfBirth(user?.date_of_birth || '');
    setGender(user?.gender || '');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');

    const payload = {
      name: name.trim(),
      phone: phone.trim(),
      date_of_birth: dateOfBirth,
      gender,
    };

    const validationError = validateProfileForm(payload);
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setSaving(true);
      await updateProfile(payload);
      setIsEditing(false);
      setSuccess('');
      showToast('Profile updated successfully.');
    } catch (err) {
      setError(err.message || 'Failed to update profile.');
      showToast(err.message || 'Failed to update profile.', 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="page-container">
      <section className="card profile-card">
        <div className="section-header">
          <div>
            <h1>Your Profile</h1>
            <p className="muted-text-tight">
              View and update your personal account information.
            </p>
          </div>

          {!isEditing && (
            <button
              type="button"
              onClick={startEditing}
              className="btn btn-primary btn-sm"
            >
              Edit Profile
            </button>
          )}
        </div>

        {success && <div className="alert alert-success">{success}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        {isEditing ? (
          <form onSubmit={handleSubmit} noValidate className="form">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="profile-name">Full Name</label>
                <input
                  id="profile-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={100}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="profile-email">Email (read-only)</label>
                <input
                  id="profile-email"
                  type="email"
                  value={user?.email || ''}
                  disabled
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="profile-phone">Phone Number</label>
                <input
                  id="profile-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  maxLength={20}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="profile-dob">Date of Birth</label>
                <input
                  id="profile-dob"
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  min="1900-01-01"
                  max={getYesterdayDateString()}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="profile-gender">Gender</label>
              <select
                id="profile-gender"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                required
              >
                <option value="">Select gender</option>
                {GENDER_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-actions">
              <button
                type="submit"
                disabled={saving}
                className="btn btn-primary"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
              <button
                type="button"
                onClick={cancelEditing}
                disabled={saving}
                className="btn btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="profile-grid">
            <div className="profile-item">
              <span className="profile-label">Full Name</span>
              <span className="profile-value">{user?.name || '—'}</span>
            </div>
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
              <span className="profile-value">
                {user?.date_of_birth
                  ? formatDisplayDate(user.date_of_birth)
                  : '—'}
              </span>
            </div>
            <div className="profile-item">
              <span className="profile-label">Gender</span>
              <span className="profile-value">{user?.gender || '—'}</span>
            </div>
            <div className="profile-item">
              <span className="profile-label">Member Since</span>
              <span className="profile-value">
                {user?.created_at
                  ? new Date(user.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })
                  : '—'}
              </span>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
