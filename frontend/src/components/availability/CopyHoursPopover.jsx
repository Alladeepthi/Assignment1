import { useEffect, useRef, useState } from 'react';
import {
  WEEKDAY_KEYS,
  WEEKDAY_LABELS,
  formatTime12h,
} from '../../utils/availabilityUtils';
import { PrimaryButton } from '../common/PrimaryButton';
import { SecondaryButton } from '../common/SecondaryButton';

function slotsSignature(slots = []) {
  return [...slots]
    .sort((a, b) => a.startTime.localeCompare(b.startTime))
    .map((s) => `${s.startTime}-${s.endTime}`)
    .join('|');
}

export function CopyHoursPopover({
  sourceDay,
  weeklyHours,
  onClose,
  onRequestCopy,
}) {
  const [selectedDays, setSelectedDays] = useState([]);
  const popoverRef = useRef(null);

  const sourceSlots = weeklyHours?.[sourceDay] || [];
  const sourceSig = slotsSignature(sourceSlots);
  const sourceSummary = sourceSlots
    .map((s) => `${formatTime12h(s.startTime)} – ${formatTime12h(s.endTime)}`)
    .join(', ');

  const otherDays = WEEKDAY_KEYS.filter((d) => d !== sourceDay);
  const matchingDays = otherDays.filter(
    (d) => slotsSignature(weeklyHours?.[d] || []) === sourceSig
  );

  useEffect(() => {
    const handleOutside = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [onClose]);

  const toggleDay = (day) => {
    if (matchingDays.includes(day)) return;
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedDays.length === 0) return;
    onRequestCopy(selectedDays);
  };

  const ctaText =
    selectedDays.length === 1
      ? `Copy to ${WEEKDAY_LABELS[selectedDays[0]]}`
      : selectedDays.length > 1
      ? `Copy to ${selectedDays.length} days`
      : 'Copy hours';

  return (
    <div
      ref={popoverRef}
      className="copy-popover"
      role="dialog"
      aria-label={`Copy ${WEEKDAY_LABELS[sourceDay]}'s hours`}
    >
      <div className="copy-popover__title">
        Copy {WEEKDAY_LABELS[sourceDay]}&apos;s hours to
      </div>
      <div className="copy-popover__subtitle">{sourceSummary}</div>

      {matchingDays.length > 0 && (
        <div className="copy-popover__match-note">
          {matchingDays.map((d) => WEEKDAY_LABELS[d].slice(0, 3)).join(', ')}{' '}
          already {matchingDays.length === 1 ? 'has' : 'have'} these hours —
          nothing to copy there.
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="copy-popover__list">
          {otherDays.map((day) => {
            const targetSlots = weeklyHours?.[day] || [];
            const isSame = matchingDays.includes(day);
            const isUnavailable = targetSlots.length === 0;
            const checked = isSame || selectedDays.includes(day);

            return (
              <label
                key={day}
                className={`copy-popover__item ${
                  isSame ? 'copy-popover__item--disabled' : ''
                }`.trim()}
              >
                <span className="copy-popover__item-left">
                  <input
                    type="checkbox"
                    disabled={isSame}
                    checked={checked}
                    onChange={() => toggleDay(day)}
                  />
                  <span>{WEEKDAY_LABELS[day]}</span>
                </span>

                {isSame && (
                  <span className="copy-popover__hint">Same hours</span>
                )}
                {!isSame && isUnavailable && (
                  <span className="copy-popover__hint">Turns it on</span>
                )}
              </label>
            );
          })}
        </div>

        <div className="copy-popover__footer-note">
          Replaces the hours on the days you pick.
        </div>

        <div className="copy-popover__actions">
          <SecondaryButton
            type="button"
            className="btn--auto"
            style={{ height: '32px', fontSize: '12px', padding: '0 10px' }}
            onClick={onClose}
          >
            Cancel
          </SecondaryButton>
          <PrimaryButton
            type="submit"
            className="btn--auto"
            disabled={selectedDays.length === 0}
            style={{ height: '32px', fontSize: '12px', padding: '0 12px' }}
          >
            {ctaText}
          </PrimaryButton>
        </div>
      </form>
    </div>
  );
}
