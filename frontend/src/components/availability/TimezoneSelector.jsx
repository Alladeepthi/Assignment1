import { Globe } from 'lucide-react';
import { TIMEZONE_OPTIONS } from '../../utils/availabilityUtils';

export function TimezoneSelector({ value, onChange }) {
  return (
    <div className="tz-selector">
      <Globe size={14} className="tz-selector__icon" aria-hidden="true" />
      <select
        aria-label="Timezone"
        className="tz-selector__select"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {TIMEZONE_OPTIONS.map((tz) => (
          <option key={tz.value} value={tz.value}>
            {tz.label}
          </option>
        ))}
      </select>
    </div>
  );
}
