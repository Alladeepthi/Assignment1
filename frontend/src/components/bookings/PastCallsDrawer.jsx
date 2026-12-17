import { CheckCircle2, Phone, Video, X } from 'lucide-react';
import { SecondaryButton } from '../common/SecondaryButton';

export function PastCallsDrawer({ isOpen, pastCalls = [], onClose }) {
  if (!isOpen) return null;

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Past calls"
      onClick={onClose}
    >
      <aside className="side-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="side-drawer__header">
          <div>
            <span className="side-drawer__eyebrow">BOOKING HISTORY</span>
            <h2 className="heading-md" style={{ marginTop: '2px' }}>
              Past calls
            </h2>
          </div>
          <button
            type="button"
            className="slot-remove-btn"
            onClick={onClose}
            aria-label="Close past calls"
          >
            <X size={16} />
          </button>
        </div>

        <div className="side-drawer__body">
          {pastCalls.map((call) => {
            const Icon = call.callType === 'Voice' ? Phone : Video;
            return (
              <div key={call.id} className="past-call-item">
                <div>
                  <div className="booking-request-card__name">
                    {call.callerName}
                  </div>
                  <div className="booking-request-card__handle">
                    <Icon
                      size={11}
                      style={{ display: 'inline', marginRight: '4px' }}
                    />
                    {call.dateLabel} · {call.duration} min
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="booking-request-card__price">
                    ₹{Number(call.price).toLocaleString('en-IN')}
                  </div>
                  <span className="past-call-status">
                    <CheckCircle2 size={11} />
                    <span>{call.status}</span>
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="side-drawer__footer" style={{ gridTemplateColumns: '1fr' }}>
          <SecondaryButton type="button" onClick={onClose}>
            Close
          </SecondaryButton>
        </div>
      </aside>
    </div>
  );
}
