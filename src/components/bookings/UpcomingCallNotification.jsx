import { useState } from 'react';
import { Video, X } from 'lucide-react';
import { useBookings } from '../../hooks/useBookings';
import { CallLobbyModal } from './CallLobbyModal';

function getInitials(name) {
  return (
    String(name || '')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0])
      .join('')
      .toUpperCase() || 'K'
  );
}

export function UpcomingCallNotification() {
  const { bookingState, dismissCallNotification } = useBookings();
  const [lobbyState, setLobbyState] = useState(null); // { call, initialJoined }

  const calls = bookingState.upcomingCalls || [];
  const nextCall = calls.find((c) => c.isToday) || calls[0];
  const mode = bookingState.liveCallMode;
  const shouldShow =
    !bookingState.notificationDismissed &&
    nextCall &&
    (mode === 'join_window' || mode === 'live');

  return (
    <>
      {shouldShow && (
        <aside
          className="call-alert-toast"
          role="status"
          aria-live="polite"
          aria-label="Upcoming call notification"
        >
          <button
            type="button"
            className="call-alert-toast__close"
            onClick={dismissCallNotification}
            aria-label="Dismiss notification"
          >
            <X size={14} />
          </button>

          <div className="call-alert-toast__top">
            <span className="call-alert-toast__avatar" aria-hidden="true">
              {getInitials(nextCall.callerName)}
            </span>

            <div>
              {mode === 'live' ? (
                <div className="call-alert-toast__eyebrow call-alert-toast__eyebrow--live">
                  <span className="call-status-dot" />
                  <span>LIVE NOW</span>
                </div>
              ) : (
                <div className="call-alert-toast__eyebrow">
                  STARTS IN 10 MIN
                </div>
              )}

              <div className="call-alert-toast__title">
                {mode === 'live'
                  ? `${nextCall.callerName.split(' ')[0]} is waiting — your call has started`
                  : `Your call with ${nextCall.callerName.split(' ')[0]} is coming up`}
              </div>

              <div className="call-alert-toast__meta">
                {nextCall.callerName} · {nextCall.callType} · {nextCall.duration}{' '}
                min
              </div>
            </div>
          </div>

          <div className="call-alert-toast__actions">
            <button
              type="button"
              className="call-alert-btn call-alert-btn--secondary"
              onClick={dismissCallNotification}
            >
              {mode === 'live' ? 'Dismiss' : 'Remind me in 5 min'}
            </button>

            <button
              type="button"
              className={`call-alert-btn ${
                mode === 'live'
                  ? 'call-alert-btn--live'
                  : 'call-alert-btn--dark'
              }`.trim()}
              onClick={() =>
                setLobbyState({
                  call: nextCall,
                  initialJoined: mode === 'live',
                })
              }
            >
              <Video size={13} />
              <span>{mode === 'live' ? 'Join now' : 'Open lobby'}</span>
            </button>
          </div>
        </aside>
      )}

      <CallLobbyModal
        call={lobbyState?.call}
        initialJoined={Boolean(lobbyState?.initialJoined)}
        onClose={() => setLobbyState(null)}
      />
    </>
  );
}
