import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <main className="page-container">
      <section className="card">
        <h1>Readings Dashboard</h1>
        <p className="muted-text">
          Welcome, <strong>{user?.name}</strong>. Readings management will be
          added in Phase 6.
        </p>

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
    </main>
  );
}
