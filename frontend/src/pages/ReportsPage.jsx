import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  fetchDailyReport,
  fetchMonthToDateReport,
  fetchPreviousMonthReport,
} from '../api/client';
import { formatDisplayDate, getTodayDateString } from '../utils/constants';

const REPORT_TABS = [
  { id: 'daily', label: 'Daily' },
  { id: 'month-to-date', label: 'Month-to-Date' },
  { id: 'previous-month', label: 'Previous Month' },
];

export default function ReportsPage() {
  const today = getTodayDateString();
  const [activeTab, setActiveTab] = useState('daily');
  const [selectedDate, setSelectedDate] = useState(today);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;

    async function loadReport() {
      if (activeTab === 'daily') {
        if (!selectedDate) {
          setError('Please select a date.');
          setReport(null);
          setLoading(false);
          return;
        }
        if (selectedDate > getTodayDateString()) {
          setError('Future dates are not allowed.');
          setReport(null);
          setLoading(false);
          return;
        }
      }

      try {
        setLoading(true);
        setError('');

        let data;
        if (activeTab === 'daily') {
          data = await fetchDailyReport(selectedDate);
        } else if (activeTab === 'month-to-date') {
          data = await fetchMonthToDateReport();
        } else {
          data = await fetchPreviousMonthReport();
        }

        if (!ignore) {
          setReport(data);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || 'Failed to load report.');
          setReport(null);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadReport();
    return () => {
      ignore = true;
    };
  }, [activeTab, selectedDate]);

  const summary = report?.summary || {
    count: 0,
    highest: null,
    lowest: null,
    average: null,
  };
  const readings = report?.readings || [];

  const periodRangeText = report
    ? report.startDate === report.endDate
      ? formatDisplayDate(report.startDate)
      : `${formatDisplayDate(report.startDate)} – ${formatDisplayDate(report.endDate)}`
    : '';

  return (
    <main className="page-container stack">
      <section className="card">
        <div className="section-header">
          <div>
            <h1>Glucose Reports</h1>
            <p className="muted-text-tight">
              Review your highest, lowest, average, and total readings across
              periods.
            </p>
          </div>
        </div>

        <div className="report-toolbar">
          <div className="tabs" role="tablist" aria-label="Report periods">
            {REPORT_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={
                  activeTab === tab.id ? 'tab-btn active' : 'tab-btn'
                }
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'daily' && (
            <div className="filter-bar">
              <label htmlFor="report-date" className="filter-label">
                Report Date
              </label>
              <input
                id="report-date"
                type="date"
                value={selectedDate}
                max={today}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="filter-input"
              />
            </div>
          )}
        </div>

        {periodRangeText && !loading && !error && (
          <p className="muted-text">
            Showing results for <strong>{periodRangeText}</strong>
          </p>
        )}

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <p className="muted-text">Loading report...</p>
        ) : !error ? (
          <>
            <div className="summary-grid">
              <div className="summary-card">
                <span className="summary-label">Highest</span>
                <span className="summary-value">
                  {summary.highest !== null ? `${summary.highest} mg/dL` : '—'}
                </span>
              </div>

              <div className="summary-card">
                <span className="summary-label">Lowest</span>
                <span className="summary-value">
                  {summary.lowest !== null ? `${summary.lowest} mg/dL` : '—'}
                </span>
              </div>

              <div className="summary-card">
                <span className="summary-label">Average</span>
                <span className="summary-value">
                  {summary.average !== null
                    ? `${Number(summary.average).toFixed(1)} mg/dL`
                    : '—'}
                </span>
              </div>

              <div className="summary-card">
                <span className="summary-label">Total Readings</span>
                <span className="summary-value">{summary.count}</span>
              </div>
            </div>

            {readings.length === 0 ? (
              <div className="empty-state">
                <p className="empty-state-title">
                  No readings recorded for this period
                </p>
                <p className="muted-text">
                  Log readings on the dashboard to see them summarized here.
                </p>
                <Link to="/dashboard" className="btn btn-primary btn-sm">
                  Go to Readings
                </Link>
              </div>
            ) : (
              <div className="table-wrap">
                <table className="readings-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Time Slot</th>
                      <th>Value (mg/dL)</th>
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
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        ) : null}
      </section>
    </main>
  );
}
