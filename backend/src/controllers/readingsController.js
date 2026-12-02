const db = require('../config/db');
const {
  isValidCalendarDate,
  parsePositiveId,
  validateReadingInput,
} = require('../utils/validation');
const { READING_SELECT, SLOT_ORDER_SQL } = require('../utils/readingQueries');

/**
 * Checks whether adding/moving a reading to (userId, readingDate, timeSlot)
 * violates either the 1-per-slot rule or the max-4-per-day rule.
 */
async function checkDailyAndSlotLimits(userId, readingDate, timeSlot, excludeId = null) {
  const params = [userId, readingDate];
  let queryText = `
    SELECT id, time_slot
    FROM glucose_readings
    WHERE user_id = $1 AND reading_date = $2
  `;

  if (excludeId !== null) {
    params.push(excludeId);
    queryText += ' AND id <> $3';
  }

  const existing = await db.query(queryText, params);

  if (existing.rows.some((row) => row.time_slot === timeSlot)) {
    return `A reading for ${timeSlot} on ${readingDate} already exists`;
  }

  if (existing.rows.length >= 4) {
    return `Maximum 4 readings per day reached for ${readingDate}`;
  }

  return null;
}

async function listReadings(req, res, next) {
  try {
    const userId = req.user.id;
    const { date } = req.query;

    // Pagination is optional: existing clients can continue calling /readings
    // without parameters and receive the first 20 rows plus metadata.
    const page = Number.parseInt(req.query.page ?? '1', 10);
    const limit = Number.parseInt(req.query.limit ?? '20', 10);
    if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 100) {
      return res.status(400).json({
        error: 'page must be >= 1 and limit must be between 1 and 100',
      });
    }

    const whereParams = [userId];
    let whereClause = 'WHERE user_id = $1';

    if (date !== undefined) {
      if (!isValidCalendarDate(date)) {
        return res
          .status(400)
          .json({ error: 'date filter must be a valid YYYY-MM-DD date' });
      }
      whereParams.push(date);
      whereClause += ' AND reading_date = $2';
    }

    const countResult = await db.query(
      `SELECT COUNT(*)::int AS total FROM glucose_readings ${whereClause}`,
      whereParams
    );
    const total = countResult.rows[0].total;
    const offset = (page - 1) * limit;
    const dataParams = [...whereParams, limit, offset];
    const result = await db.query(
      `SELECT ${READING_SELECT}
       FROM glucose_readings
       ${whereClause}
       ORDER BY reading_date DESC, ${SLOT_ORDER_SQL} ASC
       LIMIT $${dataParams.length - 1} OFFSET $${dataParams.length}`,
      dataParams
    );

    return res.json({
      readings: result.rows,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function createReading(req, res, next) {
  try {
    const validation = validateReadingInput(req.body);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    const userId = req.user.id;
    const { reading_date, time_slot, value } = validation.data;

    const limitError = await checkDailyAndSlotLimits(
      userId,
      reading_date,
      time_slot
    );
    if (limitError) {
      return res.status(409).json({ error: limitError });
    }

    const result = await db.query(
      `INSERT INTO glucose_readings (user_id, reading_date, time_slot, value)
       VALUES ($1, $2, $3, $4)
       RETURNING ${READING_SELECT}`,
      [userId, reading_date, time_slot, value]
    );

    return res.status(201).json({ reading: result.rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({
        error: 'A reading for this date and time slot already exists',
      });
    }
    return next(err);
  }
}

async function updateReading(req, res, next) {
  try {
    const readingId = parsePositiveId(req.params.id);
    if (!readingId) {
      return res.status(400).json({ error: 'Invalid reading ID' });
    }

    const validation = validateReadingInput(req.body);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    const userId = req.user.id;
    const { reading_date, time_slot, value } = validation.data;

    // Ensure the reading exists and belongs to the logged-in user
    const existing = await db.query(
      'SELECT id FROM glucose_readings WHERE id = $1 AND user_id = $2',
      [readingId, userId]
    );
    if (existing.rows.length === 0) {
      return res.status(404).json({ error: 'Reading not found' });
    }

    const limitError = await checkDailyAndSlotLimits(
      userId,
      reading_date,
      time_slot,
      readingId
    );
    if (limitError) {
      return res.status(409).json({ error: limitError });
    }

    const result = await db.query(
      `UPDATE glucose_readings
       SET reading_date = $1,
           time_slot = $2,
           value = $3,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $4 AND user_id = $5
       RETURNING ${READING_SELECT}`,
      [reading_date, time_slot, value, readingId, userId]
    );

    return res.json({ reading: result.rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({
        error: 'A reading for this date and time slot already exists',
      });
    }
    return next(err);
  }
}

async function deleteReading(req, res, next) {
  try {
    const readingId = parsePositiveId(req.params.id);
    if (!readingId) {
      return res.status(400).json({ error: 'Invalid reading ID' });
    }

    const userId = req.user.id;
    const result = await db.query(
      'DELETE FROM glucose_readings WHERE id = $1 AND user_id = $2 RETURNING id',
      [readingId, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Reading not found' });
    }

    return res.json({ message: 'Reading deleted successfully', id: readingId });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listReadings,
  createReading,
  updateReading,
  deleteReading,
};
