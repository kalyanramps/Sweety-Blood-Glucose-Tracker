const db = require('../config/db');
const {
  getTodayDateString,
  isValidCalendarDate,
} = require('../utils/validation');
const { READING_SELECT, SLOT_ORDER_SQL } = require('../utils/readingQueries');

function formatLocalDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Shared helper that computes summary stats (count, highest, lowest, average)
 * and fetches matching readings for a user within [startDate, endDate].
 */
async function buildReport(userId, period, startDate, endDate) {
  const summaryResult = await db.query(
    `SELECT
       COUNT(*)::int AS count,
       MAX(value)::int AS highest,
       MIN(value)::int AS lowest,
       ROUND(AVG(value), 1)::float AS average
     FROM glucose_readings
     WHERE user_id = $1
       AND reading_date BETWEEN $2 AND $3`,
    [userId, startDate, endDate]
  );

  const readingsResult = await db.query(
    `SELECT ${READING_SELECT}
     FROM glucose_readings
     WHERE user_id = $1
       AND reading_date BETWEEN $2 AND $3
     ORDER BY reading_date DESC, ${SLOT_ORDER_SQL} ASC`,
    [userId, startDate, endDate]
  );

  return {
    period,
    startDate,
    endDate,
    summary: summaryResult.rows[0],
    readings: readingsResult.rows,
  };
}

async function getDailyReport(req, res, next) {
  try {
    const rawDate = req.query.date;
    const today = getTodayDateString();
    const targetDate =
      typeof rawDate === 'string' && rawDate.trim() !== ''
        ? rawDate.trim()
        : today;

    if (!isValidCalendarDate(targetDate)) {
      return res
        .status(400)
        .json({ error: 'date must be a valid YYYY-MM-DD date' });
    }

    if (targetDate > today) {
      return res.status(400).json({ error: 'Future dates are not allowed' });
    }

    const report = await buildReport(
      req.user.id,
      'daily',
      targetDate,
      targetDate
    );
    return res.json(report);
  } catch (err) {
    return next(err);
  }
}

async function getMonthToDateReport(req, res, next) {
  try {
    const today = getTodayDateString();
    const rawDate = req.query.date;
    const endDate = typeof rawDate === 'string' && rawDate.trim() !== ''
      ? rawDate.trim()
      : today;

    if (!isValidCalendarDate(endDate)) {
      return res.status(400).json({ error: 'date must be a valid YYYY-MM-DD date' });
    }
    if (endDate > today) {
      return res.status(400).json({ error: 'Future dates are not allowed' });
    }

    const [year, month] = endDate.split('-').map(Number);
    const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
    const report = await buildReport(
      req.user.id,
      'month-to-date',
      startDate,
      endDate
    );
    return res.json(report);
  } catch (err) {
    return next(err);
  }
}

async function getPreviousMonthReport(req, res, next) {
  try {
    const now = new Date();
    // Day 0 of current month gives the exact last day of the previous month
    const lastDayPrevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
    const firstDayPrevMonth = new Date(
      lastDayPrevMonth.getFullYear(),
      lastDayPrevMonth.getMonth(),
      1
    );

    const startDate = formatLocalDate(firstDayPrevMonth);
    const endDate = formatLocalDate(lastDayPrevMonth);

    const report = await buildReport(
      req.user.id,
      'previous-month',
      startDate,
      endDate
    );
    return res.json(report);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getDailyReport,
  getMonthToDateReport,
  getPreviousMonthReport,
};
