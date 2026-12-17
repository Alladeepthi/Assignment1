import { useState } from 'react';
import { AlertCircle, AlertTriangle, Calendar, X } from 'lucide-react';
import {
  buildTimeOptions,
  createSlotId,
  getTodayIsoDate,
} from '../../utils/availabilityUtils';
import { AvailabilityCalendar } from './AvailabilityCalendar';
import { InputField } from '../common/InputField';
import { PrimaryButton } from '../common/PrimaryButton';
import { SecondaryButton } from '../common/SecondaryButton';

const TIME_OPTIONS = buildTimeOptions(30);

function formatSelectedSummary(startDate, endDate) {
  if (!startDate) return 'No dates selected';
  const fmt = (iso) =>
    new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });

  if (startDate === endDate) {
    return `${fmt(startDate)} · 1 day unavailable`;
  }
  const s = new Date(`${startDate}T00:00:00`);
  const e = new Date(`${endDate}T00:00:00`);
  const days = Math.round((e - s) / (1000 * 60 * 60 * 24)) + 1;
  return `${fmt(startDate)} – ${fmt(endDate)} · ${days} days unavailable`;
}

function formatExistingHint(entries) {
  if (!entries?.length) return '';
  const first = entries[0];
  const s = new Date(`${first.startDate}T00:00:00`);
  const e = new Date(`${first.endDate}T00:00:00`);
  const month = s.toLocaleString('en-US', { month: 'short' });
  const rangeStr =
    first.startDate === first.endDate
      ? `${month} ${s.getDate()}`
      : `${month} ${s.getDate()}–${e.getDate()}`;
  return `${rangeStr} is already unavailable (${first.reason || 'Unavailable'})`;
}

export function UnavailableDaysModal({
  isOpen,
  existingEntries = [],
  onClose,
  onAddEntry,
}) {
  const [range, setRange] = useState({ startDate: '', endDate: '' });
  const [reason, setReason] = useState('');
  const [allDay, setAllDay] = useState(true);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('17:00');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const today = getTodayIsoDate();

    if (!range.startDate || !range.endDate) {
      setError('Please pick a date or range from the calendar.');
      return;
    }

    if (range.startDate < today || range.endDate < today) {
      setError('Cannot select unavailable dates in the past.');
      return;
    }

    if (range.endDate < range.startDate) {
      setError('End date cannot be earlier than start date.');
      return;
    }

    if (!allDay && endTime <= startTime) {
      setError('End time must be later than start time.');
      return;
    }

    const duplicate = existingEntries.some(
      (item) =>
        item.startDate === range.startDate &&
        item.endDate === range.endDate &&
        Boolean(item.allDay) === Boolean(allDay)
    );
    if (duplicate) {
      setError('This unavailable date range is already added.');
      return;
    }

    onAddEntry({
      id: createSlotId('unavail'),
      startDate: range.startDate,
      endDate: range.endDate,
      reason: reason.trim() || 'Unavailable',
      allDay,
      ...(allDay ? {} : { startTime, endTime }),
    });

    setRange({ startDate: '', endDate: '' });
    setReason('');
    setAllDay(true);
    setError('');
    onClose();
  };

  const handleClose = () => {
    setError('');
    onClose();
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="unavail-modal-title"
    >
      <div className="unavail-modal">
        <button
          type="button"
          className="confirm-modal__close"
          onClick={handleClose}
          aria-label="Close modal"
        >
          <X size={16} />
        </button>

        <div className="unavail-modal__header">
          <h2 id="unavail-modal-title" className="heading-md">
            Add unavailable days
          </h2>
          <p className="text-subtitle" style={{ marginTop: '4px' }}>
            Pick the days you&apos;re not available. No one can book you on
            these days.
          </p>
        </div>

        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          <AvailabilityCalendar
            startDate={range.startDate}
            endDate={range.endDate}
            existingNote={formatExistingHint(existingEntries)}
            onSelectRange={(next) => {
              setRange(next);
              if (error) setError('');
            }}
          />

          <div className="unavail-modal__selected">
            <Calendar size={14} style={{ flexShrink: 0 }} />
            <span>{formatSelectedSummary(range.startDate, range.endDate)}</span>
          </div>

          <InputField
            label="Note for yourself (optional)"
            placeholder="e.g. Goa shoot"
            value={reason}
            maxLength={48}
            onChange={(e) => setReason(e.target.value)}
          />

          <div className="config-field-group">
            <label className="rule-toggle-row" style={{ padding: '10px 12px' }}>
              <div>
                <div className="text-label">Unavailable all day</div>
                <div className="text-caption">
                  Block all booking slots across the selected dates.
                </div>
              </div>
              <input
                type="checkbox"
                className="switch-input"
                checked={allDay}
                onChange={(e) => setAllDay(e.target.checked)}
              />
            </label>

            {!allDay && (
              <div className="form-row-2">
                <div className="field">
                  <label htmlFor="unavail-start-time" className="field__label">
                    From
                  </label>
                  <select
                    id="unavail-start-time"
                    className="field__input"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                  >
                    {TIME_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="unavail-end-time" className="field__label">
                    To
                  </label>
                  <select
                    id="unavail-end-time"
                    className="field__input"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                  >
                    {TIME_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>

          <div className="unavail-warning-box">
            <AlertTriangle
              size={15}
              style={{ flexShrink: 0, marginTop: '2px' }}
            />
            <span>
              Unavailable dates will block new bookings during the selected
              period. Existing bookings stay booked and may require separate
              handling.
            </span>
          </div>

          {error && (
            <span className="field__error" role="alert">
              <AlertCircle
                size={13}
                style={{ flexShrink: 0, marginTop: '2px' }}
              />
              <span>{error}</span>
            </span>
          )}

          <div className="unavail-modal__actions-right">
            <SecondaryButton
              type="button"
              className="btn--auto"
              onClick={handleClose}
            >
              Cancel
            </SecondaryButton>
            <PrimaryButton type="submit" className="btn--auto">
              Add unavailable days
            </PrimaryButton>
          </div>
        </form>
      </div>
    </div>
  );
}
