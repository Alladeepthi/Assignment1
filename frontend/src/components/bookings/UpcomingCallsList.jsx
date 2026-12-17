import { useEffect, useRef, useState } from 'react';
import { Clock, Eye, MoreHorizontal, Phone, Trash2, Video } from 'lucide-react';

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

export function UpcomingCallsList({
  calls = [],
  liveCallMode = 'join_window',
  onJoinCall,
  onViewDetails,
  onCancelCall,
  onCancelAllCalls,
}) {
  const [openMenuId, setOpenMenuId] = useState(null);
  const listRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (listRef.current && !listRef.current.contains(e.target)) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <section
      className="booking-section-block"
      aria-label="Upcoming calls"
      ref={listRef}
    >
      <div className="booking-section-header">
        <div className="booking-section-header__left">
          <span className="booking-section-eyebrow">UPCOMING</span>
          <span className="booking-count-pill">{calls.length}</span>
        </div>
      </div>

      <div className="upcoming-list-card">
        {calls.length === 0 ? (
          <div className="booking-empty-card" style={{ border: 'none' }}>
            No upcoming calls scheduled yet.
          </div>
        ) : (
          calls.map((call) => {
            const Icon = call.callType === 'Voice' ? Phone : Video;
            const effectiveMode = call.isToday
              ? liveCallMode
              : call.timingState;
            const menuOpen = openMenuId === call.id;

            return (
              <div key={call.id} className="upcoming-row">
                <div className="upcoming-row__left">
                  <div
                    className={`upcoming-date-box ${
                      call.isToday ? 'upcoming-date-box--today' : ''
                    }`.trim()}
                  >
                    <span className="upcoming-date-box__top">
                      {call.dateBadgeTop}
                    </span>
                    <span className="upcoming-date-box__num">
                      {call.dateBadgeNum}
                    </span>
                  </div>

                  <span className="booking-avatar-circle" aria-hidden="true">
                    {getInitials(call.callerName)}
                  </span>

                  <div className="upcoming-row__info">
                    <div className="upcoming-row__name">{call.callerName}</div>
                    <div className="upcoming-row__meta">
                      <Icon size={12} aria-hidden="true" />
                      <span>
                        {call.timeRange} · {call.callType} · {call.duration} min · ₹
                        {Number(call.price).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="upcoming-row__right">
                  {effectiveMode === 'live' && (
                    <>
                      <span className="call-status-pill call-status-pill--live">
                        <span className="call-status-dot" />
                        <span>Live</span>
                      </span>
                      <button
                        type="button"
                        className="upcoming-action-btn upcoming-action-btn--live"
                        onClick={() => onJoinCall(call, true)}
                      >
                        <Video size={13} />
                        <span>Join now</span>
                      </button>
                    </>
                  )}

                  {effectiveMode === 'join_window' && (
                    <>
                      <span className="call-status-pill call-status-pill--soon">
                        <span className="call-status-dot" />
                        <span>Starts in 8 min</span>
                      </span>
                      <button
                        type="button"
                        className="upcoming-action-btn upcoming-action-btn--dark"
                        onClick={() => onJoinCall(call, false)}
                      >
                        <Video size={13} />
                        <span>Join</span>
                      </button>
                    </>
                  )}

                  {effectiveMode === 'scheduled' && (
                    <>
                      {call.isToday && (
                        <span className="upcoming-starts-muted">
                          <Clock size={12} />
                          <span>Starts in 2h 15m</span>
                        </span>
                      )}
                      <button
                        type="button"
                        className="upcoming-action-btn upcoming-action-btn--outline"
                        onClick={() => onViewDetails(call)}
                      >
                        Details
                      </button>
                    </>
                  )}

                  <div className="upcoming-more-wrap">
                    <button
                      type="button"
                      className="upcoming-more-btn"
                      aria-expanded={menuOpen}
                      aria-haspopup="menu"
                      onClick={() =>
                        setOpenMenuId((prev) =>
                          prev === call.id ? null : call.id
                        )
                      }
                      aria-label={`More options for ${call.callerName}`}
                    >
                      <MoreHorizontal size={15} />
                    </button>

                    {menuOpen && (
                      <div className="upcoming-more-menu" role="menu">
                        <button
                          type="button"
                          className="sidebar-popover__item"
                          role="menuitem"
                          onClick={() => {
                            setOpenMenuId(null);
                            onViewDetails(call);
                          }}
                        >
                          <Eye size={13} />
                          <span>View details</span>
                        </button>
                        <button
                          type="button"
                          className="sidebar-popover__item"
                          role="menuitem"
                          onClick={() => {
                            setOpenMenuId(null);
                            onJoinCall(call, false);
                          }}
                        >
                          <Video size={13} />
                          <span>Open lobby</span>
                        </button>
                        <div className="sidebar-popover__divider" />
                        <button
                          type="button"
                          className="sidebar-popover__item sidebar-popover__item--danger"
                          role="menuitem"
                          onClick={() => {
                            setOpenMenuId(null);
                            onCancelCall(call);
                          }}
                        >
                          <Trash2 size={13} />
                          <span>Cancel call</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {calls.length > 0 && (
        <div className="cancel-all-row">
          <button
            type="button"
            className="btn btn--auto btn--danger"
            style={{ height: '34px', fontSize: '12px', padding: '0 16px' }}
            onClick={onCancelAllCalls}
          >
            Cancel all upcoming calls
          </button>
        </div>
      )}
    </section>
  );
}
