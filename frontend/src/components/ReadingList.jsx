import { formatDisplayDate, getTodayDateString } from '../utils/constants';

export default function ReadingList({
  readings,
  loading,
  error,
  filterDate,
  onFilterDateChange,
  pagination,
  onPageChange,
  onEdit,
  onDelete,
  deletingId,
}) {
  const today = getTodayDateString();

  return (
    <section className="card">
      <div className="section-header">
        <div>
          <h2>Your Glucose Readings</h2>
          <p className="muted-text-tight">
            Showing {readings.length}{' '}
            {readings.length === 1 ? 'reading' : 'readings'}
            {filterDate ? ` for ${formatDisplayDate(filterDate)}` : ''}
          </p>
        </div>

        <div className="filter-bar">
          <label htmlFor="filter-date" className="filter-label">
            Filter by date
          </label>
          <input
            id="filter-date"
            type="date"
            value={filterDate}
            max={today}
            onChange={(e) => onFilterDateChange(e.target.value)}
            className="filter-input"
          />
          {filterDate && (
            <button
              type="button"
              onClick={() => onFilterDateChange('')}
              className="btn btn-secondary btn-sm"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="reading-skeletons" aria-label="Loading readings" role="status">
          <span className="skeleton skeleton-heading" />
          {Array.from({ length: 4 }, (_, index) => (
            <div className="skeleton-row" key={index}>
              <span className="skeleton skeleton-cell" />
              <span className="skeleton skeleton-cell" />
              <span className="skeleton skeleton-cell" />
              <span className="skeleton skeleton-action" />
            </div>
          ))}
          <span className="sr-only">Loading your readings...</span>
        </div>
      ) : readings.length === 0 ? (
        <div className="empty-state">
          <p className="empty-state-title">
            {filterDate
              ? `No readings recorded for ${formatDisplayDate(filterDate)}`
              : 'No glucose readings yet'}
          </p>
          <p className="muted-text-tight">
            {filterDate
              ? 'Try another date or clear the filter to view all your logs.'
              : 'Use the form above to add your first reading.'}
          </p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="readings-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Time Slot</th>
                <th>Value (mg/dL)</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {readings.map((reading) => (
                <tr key={reading.id}>
                  <td>{formatDisplayDate(reading.reading_date)}</td>
                  <td>
                    <span className="slot-badge">{reading.time_slot}</span>
                  </td>
                  <td>
                    <strong>{reading.value}</strong> mg/dL
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button
                        type="button"
                        onClick={() => onEdit(reading)}
                        className="btn btn-secondary btn-sm"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(reading)}
                        disabled={deletingId === reading.id}
                        className="btn btn-danger btn-sm"
                      >
                        {deletingId === reading.id ? 'Deleting...' : 'Delete'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && pagination && pagination.totalPages > 1 && (
        <div className="pagination-bar" aria-label="Reading list pagination">
          <span className="muted-text-tight">
            Page {pagination.page} of {pagination.totalPages} · {pagination.total} readings
          </span>
          <div className="pagination-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onPageChange(pagination.page - 1)}
              disabled={pagination.page <= 1}
            >
              Previous
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onPageChange(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
