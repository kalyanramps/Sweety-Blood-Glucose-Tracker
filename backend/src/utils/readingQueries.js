const READING_SELECT = `
  id,
  user_id,
  TO_CHAR(reading_date, 'YYYY-MM-DD') AS reading_date,
  time_slot,
  value,
  created_at,
  updated_at
`;

const SLOT_ORDER_SQL = `
  CASE time_slot
    WHEN 'Morning' THEN 1
    WHEN 'After breakfast' THEN 2
    WHEN 'After lunch' THEN 3
    WHEN 'After dinner' THEN 4
    ELSE 5
  END
`;

module.exports = {
  READING_SELECT,
  SLOT_ORDER_SQL,
};
