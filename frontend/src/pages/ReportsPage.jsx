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


function MonthlyGlucoseChart({ readings }) {
  const byDate = new Map();
  readings.forEach((reading) => {
    const date = String(reading.reading_date).slice(0, 10);
    const values = byDate.get(date) || [];
    values.push(Number(reading.value));
    byDate.set(date, values);
  });

  const points = [...byDate.entries()]
    .map(([date, values]) => ({
      date,
      value: values.reduce((sum, value) => sum + value, 0) / values.length,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  if (points.length === 0) return null;

  const width = 720;
  const height = 250;
  const left = 48;
  const right = 690;
  const top = 24;
  const bottom = 194;
  const values = points.map((point) => point.value);
  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);
  const range = Math.max(maxValue - minValue, 20);
  const chartMin = Math.max(0, minValue - range * 0.2);
  const chartMax = maxValue + range * 0.2;
  const x = (index) => points.length === 1
    ? (left + right) / 2
    : left + (index / (points.length - 1)) * (right - left);
  const y = (value) => bottom - ((value - chartMin) / (chartMax - chartMin)) * (bottom - top);
  const polyline = points.map((point, index) => `${x(index)},${y(point.value)}`).join(' ');

  return (
    <section className="card glucose-chart-card">
      <div className="section-header">
        <div>
          <h2>Monthly Glucose Trend</h2>
          <p className="muted-text-tight">Daily average glucose level for the selected month (mg/dL)</p>
        </div>
        <span className="chart-point-count">{points.length} days</span>
      </div>
      <div className="chart-scroll">
        <svg className="glucose-chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Line chart of daily average glucose readings">
          {[0, 1, 2, 3].map((step) => {
            const value = chartMin + ((chartMax - chartMin) * step) / 3;
            const yy = y(value);
            return (
              <g key={step}>
                <line x1={left} y1={yy} x2={right} y2={yy} className="chart-grid-line" />
                <text x={left - 9} y={yy + 4} textAnchor="end" className="chart-axis-label">{Math.round(value)}</text>
              </g>
            );
          })}
          <polyline points={polyline} className="chart-line" />
          {points.map((point, index) => (
            <g key={point.date}>
              <circle cx={x(index)} cy={y(point.value)} r="5" className="chart-dot">
                <title>{point.date}: {point.value.toFixed(1)} mg/dL</title>
              </circle>
              {(index === 0 || index === points.length - 1 || index % Math.ceil(points.length / 6) === 0) && (
                <text x={x(index)} y={bottom + 24} textAnchor="middle" className="chart-axis-label">
                  {Number(point.date.slice(8, 10))}
                </text>
              )}
            </g>
          ))}
          <text x={left} y={height - 5} className="chart-axis-label">Day of month</text>
        </svg>
      </div>
    </section>
  );
}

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
          data = await fetchMonthToDateReport(selectedDate);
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

          {(activeTab === 'daily' || activeTab === 'month-to-date') && (
            <div className="filter-bar">
              <label htmlFor="report-date" className="filter-label">
                {activeTab === 'daily' ? 'Report Date' : 'Month through'}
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
            {activeTab === 'month-to-date' && (
              <MonthlyGlucoseChart readings={readings} />
            )}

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
