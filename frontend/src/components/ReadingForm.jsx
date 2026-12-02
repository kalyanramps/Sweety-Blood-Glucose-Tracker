import { useEffect, useState } from 'react';
import {
  TIME_SLOTS,
  getAvailableSlotsForDate,
  getTodayDateString,
  validateReadingForm,
} from '../utils/constants';

export default function ReadingForm({
  editingReading,
  onSubmit,
  onCancelEdit,
}) {
  const today = getTodayDateString();
  const [readingDate, setReadingDate] = useState(today);
  const [timeSlot, setTimeSlot] = useState(
    () => getAvailableSlotsForDate(today)[0] || TIME_SLOTS[0]
  );
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const availableSlots = getAvailableSlotsForDate(readingDate);
  const effectiveSlots =
    availableSlots.length > 0 ? availableSlots : [TIME_SLOTS[0]];

  useEffect(() => {
    setError('');
    if (editingReading) {
      const nextDate = editingReading.reading_date;
      const slots = getAvailableSlotsForDate(nextDate);
      setReadingDate(nextDate);
      setTimeSlot(
        slots.includes(editingReading.time_slot)
          ? editingReading.time_slot
          : slots[0] || TIME_SLOTS[0]
      );
      setValue(String(editingReading.value));
    } else {
      const currentToday = getTodayDateString();
      const slots = getAvailableSlotsForDate(currentToday);
      setReadingDate(currentToday);
      setTimeSlot(slots[0] || TIME_SLOTS[0]);
      setValue('');
    }
  }, [editingReading]);

  function handleDateChange(nextDate) {
    setReadingDate(nextDate);
    const slots = getAvailableSlotsForDate(nextDate);
    if (slots.length > 0 && !slots.includes(timeSlot)) {
      setTimeSlot(slots[0]);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const validationError = validateReadingForm({
      reading_date: readingDate,
      time_slot: timeSlot,
      value,
    });
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setSubmitting(true);
      await onSubmit({
        reading_date: readingDate,
        time_slot: timeSlot,
        value: Number(String(value).trim()),
      });

      if (!editingReading) {
        setValue('');
      }
    } catch (err) {
      setError(err.message || 'Could not save reading. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  const isTodayRestricted =
    readingDate === today && effectiveSlots.length < TIME_SLOTS.length;

  return (
    <section className="card">
      <div className="section-header">
        <div>
          <h2>{editingReading ? 'Edit Glucose Reading' : 'Add Glucose Reading'}</h2>
          <p className="muted-text-tight">
            Whole number between 40 and 600 mg/dL &bull; Max 4 readings per day
            (1 per slot)
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit} noValidate className="form">
        <div className="form-row-3">
          <div className="form-group">
            <label htmlFor="reading-date">Date</label>
            <input
              id="reading-date"
              type="date"
              value={readingDate}
              max={today}
              onChange={(e) => handleDateChange(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="reading-slot">Time Slot</label>
            <select
              id="reading-slot"
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value)}
              required
            >
              {effectiveSlots.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="reading-value">Glucose (mg/dL)</label>
            <input
              id="reading-value"
              type="number"
              min={40}
              max={600}
              step={1}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="e.g. 110"
              required
            />
          </div>
        </div>

        {isTodayRestricted && (
          <p className="muted-text-tight">
            Today&apos;s slots unlock by time of day (After breakfast: 8 AM,
            After lunch: 12 PM, After dinner: 7 PM). All 4 slots are available
            for past dates.
          </p>
        )}

        <div className="form-actions">
          <button type="submit" disabled={submitting} className="btn btn-primary">
            {submitting
              ? 'Saving...'
              : editingReading
                ? 'Save Changes'
                : 'Add Reading'}
          </button>

          {editingReading && (
            <button
              type="button"
              onClick={onCancelEdit}
              disabled={submitting}
              className="btn btn-secondary"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
