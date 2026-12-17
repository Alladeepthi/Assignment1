import { Check, X } from 'lucide-react';
import {
  buildTimeOptions,
  timeToMinutes,
} from '../../utils/availabilityUtils';

const TIME_OPTIONS = buildTimeOptions(30);

export function TimeRangeInput({
  startTime,
  endTime,
  existingSlots = [],
  onChangeStart,
  onChangeEnd,
  onConfirm,
  onCancel,
  hasError = false,
}) {
  const isTimeInUse = (hhmm) => {
    const mins = timeToMinutes(hhmm);
    return existingSlots.some((s) => {
      const sStart = timeToMinutes(s.startTime);
      const sEnd = timeToMinutes(s.endTime);
      return mins >= sStart && mins < sEnd;
    });
  };

  return (
    <div className="inline-slot-editor">
      <div
        className={`inline-slot-editor__controls ${
          hasError ? 'inline-slot-editor__controls--error' : ''
        }`.trim()}
      >
        <select
          aria-label="Start time"
          className="inline-time-select"
          value={startTime}
          onChange={(e) => onChangeStart(e.target.value)}
        >
          {TIME_OPTIONS.map((opt) => {
            const used = isTimeInUse(opt.value);
            return (
              <option key={opt.value} value={opt.value}>
                {used ? `${opt.label} (In use)` : opt.label}
              </option>
            );
          })}
        </select>

        <span className="time-range-sep" aria-hidden="true">
          –
        </span>

        <select
          aria-label="End time"
          className="inline-time-select"
          value={endTime}
          onChange={(e) => onChangeEnd(e.target.value)}
        >
          {TIME_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        className="inline-slot-confirm"
        onClick={onConfirm}
        aria-label="Confirm hours"
        title="Confirm hours"
      >
        <Check size={14} strokeWidth={2.5} />
      </button>

      <button
        type="button"
        className="inline-slot-cancel"
        onClick={onCancel}
        aria-label="Cancel adding hours"
        title="Cancel"
      >
        <X size={14} />
      </button>
    </div>
  );
}
