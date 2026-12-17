import { Calendar, Clock, Phone, Video, X } from 'lucide-react';
import { PrimaryButton } from '../common/PrimaryButton';
import { SecondaryButton } from '../common/SecondaryButton';

function getInitials(name) {
  return (
    String(name || '')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0])
      .join('')
      .toUpperCase() || 'C'
  );
}

export function CallDetailsDrawer({
  item,
  kind = 'request', // 'request' | 'upcoming'
  onClose,
  onAccept,
  onDecline,
  onJoin,
}) {
  if (!item) return null;

  const Icon = item.callType === 'Voice' ? Phone : Video;

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Call details"
      onClick={onClose}
    >
      <aside className="side-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="side-drawer__header">
          <div>
            <span className="side-drawer__eyebrow">
              {kind === 'request' ? 'BOOKING REQUEST' : 'UPCOMING CALL'}
            </span>
            <h2 className="heading-md" style={{ marginTop: '2px' }}>
              {item.callType} Call Details
            </h2>
          </div>
          <button
            type="button"
            className="slot-remove-btn"
            onClick={onClose}
            aria-label="Close details"
          >
            <X size={16} />
          </button>
        </div>

        <div className="side-drawer__body">
          <div className="drawer-caller-card">
            <span className="booking-avatar-circle" aria-hidden="true">
              {getInitials(item.callerName)}
            </span>
            <div>
              <div className="booking-request-card__name">{item.callerName}</div>
              <div className="booking-request-card__handle">
                {item.callerHandle || '@creator'}
                {item.historyNote ? ` · ${item.historyNote}` : ''}
              </div>
            </div>
          </div>

          <div className="drawer-meta-list">
            <div className="drawer-meta-row">
              <span className="text-caption">Format</span>
              <span className="drawer-meta-val">
                <Icon size={13} />
                <span>
                  {item.callType} · {item.duration} min
                </span>
              </span>
            </div>

            <div className="drawer-meta-row">
              <span className="text-caption">Scheduled</span>
              <span className="drawer-meta-val">
                <Calendar size={13} />
                <span>
                  {item.dateLabel || (item.isToday ? 'Today' : `${item.dateBadgeTop} ${item.dateBadgeNum}`)} ·{' '}
                  {item.timeLabel || item.timeRange}
                </span>
              </span>
            </div>

            <div className="drawer-meta-row">
              <span className="text-caption">Call fee</span>
              <span className="drawer-meta-val">
                <strong>₹{Number(item.price).toLocaleString('en-IN')}</strong>
              </span>
            </div>

            {item.respondIn && (
              <div className="drawer-meta-row">
                <span className="text-caption">Response deadline</span>
                <span className="drawer-meta-val">
                  <Clock size={13} />
                  <span>Respond in {item.respondIn}</span>
                </span>
              </div>
            )}
          </div>

          <div className="drawer-note-box">
            <div className="text-label" style={{ marginBottom: '4px' }}>
              Caller agenda / notes
            </div>
            <p className="text-subtitle">
              {item.note || 'No additional notes provided by the caller.'}
            </p>
          </div>
        </div>

        <div className="side-drawer__footer">
          {kind === 'request' ? (
            <>
              <SecondaryButton
                type="button"
                onClick={() => {
                  onDecline?.(item.id);
                  onClose();
                }}
              >
                Decline
              </SecondaryButton>
              <PrimaryButton
                type="button"
                onClick={() => {
                  onAccept?.(item.id);
                  onClose();
                }}
              >
                Accept Request
              </PrimaryButton>
            </>
          ) : (
            <>
              <SecondaryButton type="button" onClick={onClose}>
                Close
              </SecondaryButton>
              <PrimaryButton
                type="button"
                onClick={() => {
                  onClose();
                  onJoin?.(item);
                }}
              >
                Open Lobby
              </PrimaryButton>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
