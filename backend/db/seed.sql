-- Sweety demo seed data
-- Safe to run more than once.
-- Replace the password hash placeholder with the bcrypt hash generated locally.

INSERT INTO
    users (
        name,
        email,
        phone,
        date_of_birth,
        gender,
        password_hash
    )
VALUES (
        'Sweety Demo User',
        'demo@sweety.local',
        '9000000000',
        '1995-05-15',
        'Other',
        '$2b$10$k6U/aDg9eFGe4KaotGrCX.5kwKRfRar8KUxuMzv.sDwOCalqW5z26'
    ) ON CONFLICT (email) DO NOTHING;

-- Insert sample readings for the demo account.
-- All dates are today or in the past.

INSERT INTO
    glucose_readings (
        user_id,
        reading_date,
        time_slot,
        value
    )
SELECT u.id, CURRENT_DATE - INTERVAL '1 day', sample.time_slot, sample.value
FROM users u
    CROSS JOIN (
        VALUES ('Morning', 110), ('After breakfast', 145), ('After lunch', 132), ('After dinner', 118)
    ) AS sample (time_slot, value)
WHERE
    u.email = 'demo@sweety.local' ON CONFLICT (
        user_id,
        reading_date,
        time_slot
    ) DO NOTHING;

INSERT INTO
    glucose_readings (
        user_id,
        reading_date,
        time_slot,
        value
    )
SELECT u.id, CURRENT_DATE, 'Morning', 108
FROM users u
WHERE
    u.email = 'demo@sweety.local' ON CONFLICT (
        user_id,
        reading_date,
        time_slot
    ) DO NOTHING;