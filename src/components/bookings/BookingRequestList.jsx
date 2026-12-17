import { Calendar, ChevronRight, Clock, Info, Phone, Video } from 'lucide-react';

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

export function BookingRequestList({
  requests = [],
  onAccept,
  onDecline,
  onViewDetails,
}) {
  return (
    <section className="booking-section-block" aria-label="Needs your response">
      <div className="booking-section-header">
        <div className="booking-section-header__left">
          <span className="booking-section-eyebrow">NEEDS YOUR RESPONSE</span>
          <span className="booking-count-pill">{requests.length}</span>
        </div>
        <span className="booking-section-hint">
          Unanswered requests expire after 48h, or 2h before the call
        </span>
      </div>

      {requests.length === 0 ? (
        <div className="booking-empty-card">
          All caught up — no pending call requests right now.
        </div>
      ) : (
        <div className="booking-request-stack">
          {requests.map((req) => {
            const Icon = req.callType === 'Voice' ? Phone : Video;
            return (
              <article key={req.id} className="booking-request-card">
                <div className="booking-request-card__top">
                  <div className="booking-request-card__caller">
                    <span className="booking-avatar-circle" aria-hidden="true">
                      {getInitials(req.callerName)}
                    </span>
                    <div>
                      <div className="booking-request-card__title-row">
                        <span className="booking-request-card__name">
                          {req.callerName}
                        </span>
                        <span className="booking-request-card__type">
                          <Icon size={12} aria-hidden="true" />
                          <span>
                            {req.callType} · {req.duration} min
                          </span>
                        </span>
                      </div>
                      <div className="booking-request-card__handle">
                        {req.callerHandle} · {req.historyNote}
                      </div>
                    </div>
                  </div>

                  <div className="booking-request-card__price-col">
                    <div className="booking-request-card__price">
                      ₹{Number(req.price).toLocaleString('en-IN')}
                    </div>
                    <span className="respond-pill">
                      <Clock size={11} />
                      <span>Respond in {req.respondIn}</span>
                    </span>
                  </div>
                </div>

                <div className="booking-request-card__datetime">
                  <Calendar size={13} />
                  <span>
                    {req.dateLabel} · {req.timeLabel}
                  </span>
                </div>

                {req.conflictNote && (
                  <div className="booking-conflict-pill">
                    <Info size={12} />
                    <span>{req.conflictNote}</span>
                  </div>
                )}

                <div className="booking-request-card__footer">
                  <button
                    type="button"
                    className="view-details-btn"
                    onClick={() => onViewDetails(req)}
                  >
                    <span>View details</span>
                    <ChevronRight size={14} />
                  </button>

                  <div className="booking-request-card__actions">
                    <button
                      type="button"
                      className="req-btn req-btn--decline"
                      onClick={() => onDecline(req.id)}
                    >
                      Decline
                    </button>
                    <button
                      type="button"
                      className="req-btn req-btn--accept"
                      onClick={() => onAccept(req.id)}
                    >
                      Accept
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
