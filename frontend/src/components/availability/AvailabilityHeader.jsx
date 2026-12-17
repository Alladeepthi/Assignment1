import { Link } from 'react-router-dom';
import { ArrowLeft, Calendar, DollarSign } from 'lucide-react';
import { TimezoneSelector } from './TimezoneSelector';
import { SaveAvailabilityButton } from './SaveAvailabilityButton';

export function AvailabilityHeader({
  timezone,
  onChangeTimezone,
  isDirty,
  isSaving,
  onSave,
}) {
  return (
    <header className="avail-header-wrap">
      <div className="avail-header">
        <div className="avail-header__left">
          <Link to="/dashboard/bookings" className="dashboard-back-link">
            <ArrowLeft size={14} />
            <span>Bookings</span>
          </Link>

          <h1 className="dashboard-page-header__title">Availability</h1>
          <p className="dashboard-page-header__subtitle">
            Set when people can book you, and what your calls cost.
          </p>
        </div>

        <div className="avail-header__controls">
          <TimezoneSelector value={timezone} onChange={onChangeTimezone} />
          <SaveAvailabilityButton
            isDirty={isDirty}
            isSaving={isSaving}
            onClick={onSave}
          />
        </div>
      </div>

      <div className="avail-subtabs" role="navigation" aria-label="Booking setup sections">
        <span className="avail-subtab avail-subtab--active">
          <Calendar size={14} />
          <span>Availability</span>
        </span>
        <Link to="/dashboard/bookings/configure" className="avail-subtab">
          <DollarSign size={14} />
          <span>Pricing</span>
        </Link>
      </div>
    </header>
  );
}
