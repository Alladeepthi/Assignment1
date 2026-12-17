import { useState } from 'react';
import { AlertCircle, Shield } from 'lucide-react';
import { WEEKDAY_KEYS } from '../../utils/availabilityUtils';
import { AvailabilityDayRow } from './AvailabilityDayRow';

export function WeeklyHoursCard({
  weeklyHours,
  dayErrors = {},
  scheduleError = '',
  onToggleDayEnabled,
  onCommitAddSlot,
  onCommitEditSlot,
  onRemoveSlot,
  onRequestCopy,
}) {
  const [activeCopyDay, setActiveCopyDay] = useState(null);

  return (
    <section className="avail-card" aria-label="Weekly hours">
      <div className="avail-card__header">
        <h2 className="avail-card__title">Weekly hours</h2>
        <p className="avail-card__desc">
          Set when you&apos;re free. Fans and brands book from these hours — you
          approve every request. Brand calls follow your AI agent&apos;s hours
          while it&apos;s on.
        </p>
      </div>

      {scheduleError && (
        <div className="alert-box alert-box--error" role="alert">
          <AlertCircle size={15} style={{ flexShrink: 0, marginTop: '1px' }} />
          <span>{scheduleError}</span>
        </div>
      )}

      <div className="weekly-rows">
        {WEEKDAY_KEYS.map((dayKey) => (
          <AvailabilityDayRow
            key={dayKey}
            dayKey={dayKey}
            slots={weeklyHours[dayKey] || []}
            weeklyHours={weeklyHours}
            dayValidation={dayErrors[dayKey]}
            copyOpen={activeCopyDay === dayKey}
            onToggleDayEnabled={onToggleDayEnabled}
            onCommitAddSlot={onCommitAddSlot}
            onCommitEditSlot={onCommitEditSlot}
            onRemoveSlot={onRemoveSlot}
            onOpenCopy={(day) => setActiveCopyDay(day)}
            onCloseCopy={() => setActiveCopyDay(null)}
            onRequestCopy={(sourceDay, targets) => {
              setActiveCopyDay(null);
              onRequestCopy(sourceDay, targets);
            }}
          />
        ))}
      </div>

      <div className="weekly-info-banner">
        <Shield size={15} className="weekly-info-banner__icon" />
        <span>
          Changes to your hours only apply to new bookings — calls already
          booked won&apos;t change. Every request needs your approval, and
          unanswered requests expire after 48h or 2h before the call.
        </span>
      </div>
    </section>
  );
}
