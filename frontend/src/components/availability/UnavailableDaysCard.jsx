import { Plus, X } from 'lucide-react';
import {
  formatTime12h,
  formatUnavailableBadge,
} from '../../utils/availabilityUtils';
import { SecondaryButton } from '../common/SecondaryButton';

export function UnavailableDaysCard({
  entries = [],
  onOpenModal,
  onRemoveEntry,
}) {
  return (
    <section className="avail-card" aria-label="Unavailable days">
      <div className="avail-card__header">
        <h2 className="avail-card__title">Unavailable days</h2>
        <p className="avail-card__desc">
          No one can book you on these days. If your AI agent is on, it still
          takes calls.
        </p>
      </div>

      {entries.length > 0 && (
        <div className="unavail-list">
          {entries.map((entry) => {
            const badge = formatUnavailableBadge(entry);
            return (
              <div key={entry.id} className="unavail-item">
                <div className="unavail-item__left">
                  <div className="unavail-date-badge">
                    <span className="unavail-date-badge__month">
                      {badge.month}
                    </span>
                    <span className="unavail-date-badge__days">
                      {badge.days}
                    </span>
                  </div>

                  <div className="unavail-item__meta">
                    <div className="unavail-item__reason">
                      {entry.reason || 'Unavailable'}
                    </div>
                    <div className="unavail-item__sub">
                      {entry.allDay
                        ? 'Unavailable all day'
                        : `${formatTime12h(entry.startTime)} – ${formatTime12h(
                            entry.endTime
                          )}`}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  className="slot-remove-btn"
                  onClick={() => onRemoveEntry(entry.id)}
                  aria-label={`Remove ${entry.reason || 'unavailable dates'}`}
                >
                  <X size={14} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      <SecondaryButton
        type="button"
        onClick={onOpenModal}
        style={{ height: '38px', fontSize: '13px' }}
      >
        <Plus size={14} />
        <span>Add unavailable days</span>
      </SecondaryButton>
    </section>
  );
}
