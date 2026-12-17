import { AlertCircle } from 'lucide-react';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const TIMEZONES = [
  { value: 'Asia/Kolkata', label: 'Asia/Kolkata (IST, UTC+05:30)' },
  { value: 'America/New_York', label: 'America/New_York (EST/EDT)' },
  { value: 'America/Los_Angeles', label: 'America/Los_Angeles (PST/PDT)' },
  { value: 'Europe/London', label: 'Europe/London (GMT/BST)' },
  { value: 'UTC', label: 'UTC' },
];

export function BookingAvailabilityForm({
  availability,
  onToggleDay,
  onChangeField,
  errors = {},
}) {
  return (
    <section className="config-section">
      <div className="config-section__header">
        <h2 className="heading-md">Availability</h2>
        <p className="text-subtitle">
          Set the days and working hours when fans and brands can request calls.
        </p>
      </div>

      <div className="config-field-group">
        <span className="text-label">Available Weekdays</span>
        <div className="chip-row">
          {WEEKDAYS.map((day) => {
            const active = availability.days.includes(day);
            return (
              <button
                key={day}
                type="button"
                className={`day-pill ${active ? 'day-pill--active' : ''}`.trim()}
                onClick={() => onToggleDay(day)}
                aria-pressed={active}
              >
                {day}
              </button>
            );
          })}
        </div>
        {errors.days && (
          <span className="field__error" role="alert">
            <AlertCircle size={13} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{errors.days}</span>
          </span>
        )}
      </div>

      <div className="config-grid-3">
        <div className="field">
          <label htmlFor="avail-start" className="field__label">
            Start Time
          </label>
          <input
            id="avail-start"
            type="time"
            className={`field__input ${
              errors.timeRange ? 'field__input--error' : ''
            }`.trim()}
            value={availability.startTime}
            onChange={(e) => onChangeField('startTime', e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="avail-end" className="field__label">
            End Time
          </label>
          <input
            id="avail-end"
            type="time"
            className={`field__input ${
              errors.timeRange ? 'field__input--error' : ''
            }`.trim()}
            value={availability.endTime}
            onChange={(e) => onChangeField('endTime', e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="avail-timezone" className="field__label">
            Timezone
          </label>
          <select
            id="avail-timezone"
            className="field__input"
            value={availability.timezone}
            onChange={(e) => onChangeField('timezone', e.target.value)}
          >
            {TIMEZONES.map((tz) => (
              <option key={tz.value} value={tz.value}>
                {tz.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {errors.timeRange && (
        <span className="field__error" role="alert">
          <AlertCircle size={13} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>{errors.timeRange}</span>
        </span>
      )}
    </section>
  );
}
