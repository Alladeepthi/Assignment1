import { ChevronRight, Sparkles } from 'lucide-react';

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

export function NextCallSpotlightCard({
  nextCall,
  requestsCount = 0,
  upcomingCount = 0,
  liveCallMode = 'join_window',
  onChangeMode,
  onJoinCall,
  onViewAiLogs,
}) {
  const isLive = liveCallMode === 'live';
  const isJoinWindow = liveCallMode === 'join_window';

  const now = new Date();
  const currentMonthShort = now.toLocaleDateString('en-US', { month: 'short' });
  const prevMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevMonthFull = prevMonthDate.toLocaleDateString('en-US', {
    month: 'long',
  });

  const nextStartLabel =
    nextCall?.startTimeLabel ||
    String(nextCall?.timeRange || '4:00 PM').split('–')[0].trim();
  const opensAtLabel = nextCall?.opensAtLabel || '10 min before';

  return (
    <aside className="bookings-right-col" aria-label="Booking summary and next call">
      <div className="right-kpi-pair">
        <div className="right-kpi-card">
          <div className="right-kpi-card__label">Needs your response</div>
          <div className="right-kpi-card__val">
            {String(requestsCount).padStart(2, '0')}
          </div>
          <div className="right-kpi-card__sub">
            {requestsCount} from fans · 0 from brands
          </div>
        </div>

        <div className="right-kpi-card">
          <div className="right-kpi-card__label">Upcoming this week</div>
          <div className="right-kpi-card__val">
            {String(upcomingCount).padStart(2, '0')}
          </div>
          <div className="right-kpi-card__sub">
            {nextCall
              ? `Next: ${nextCall.isToday ? 'Today' : `${nextCall.dateBadgeTop} ${nextCall.dateBadgeNum}`}, ${nextStartLabel}`
              : 'No upcoming calls'}
          </div>
        </div>
      </div>

      <div className="earned-kpi-card">
        <div className="right-kpi-card__label">
          Earned from calls · {currentMonthShort}
        </div>
        <div className="earned-kpi-card__val">₹24,300</div>
        <div className="earned-kpi-card__trend">+18% vs {prevMonthFull}</div>
      </div>

      {nextCall && (
        <div className="next-call-card">
          <div className="next-call-card__top">
            <span
              className={`next-call-badge ${
                isLive ? 'next-call-badge--live' : ''
              }`.trim()}
            >
              {isLive ? 'Live now' : 'Next call'}
            </span>
            <span className="next-call-card__timing">
              {isLive
                ? 'Started 2 min ago'
                : isJoinWindow
                ? 'in 8 min'
                : 'In 2h 15m'}
            </span>
          </div>

          <div className="next-call-card__person">
            <span className="next-call-card__avatar" aria-hidden="true">
              {getInitials(nextCall.callerName)}
            </span>
            <div>
              <div className="next-call-card__name">{nextCall.callerName}</div>
              <div className="next-call-card__meta">
                {nextCall.isToday
                  ? 'Today'
                  : `${nextCall.dateBadgeTop} ${nextCall.dateBadgeNum}`}{' '}
                · {nextStartLabel} · {nextCall.callType} · {nextCall.duration}{' '}
                min
              </div>
            </div>
          </div>

          {isLive && (
            <>
              <button
                type="button"
                className="next-call-cta next-call-cta--live"
                onClick={() => onJoinCall(nextCall, true)}
              >
                Join now
              </button>
              <p className="next-call-card__note">
                {nextCall.callerName.split(' ')[0]} is waiting for you.
              </p>
            </>
          )}

          {isJoinWindow && (
            <>
              <button
                type="button"
                className="next-call-cta next-call-cta--white"
                onClick={() => onJoinCall(nextCall, false)}
              >
                Join call
              </button>
              <p className="next-call-card__note">
                Check your camera and mic in the lobby before{' '}
                {nextCall.callerName.split(' ')[0]} joins.
              </p>
            </>
          )}

          {!isLive && !isJoinWindow && (
            <>
              <button
                type="button"
                className="next-call-cta next-call-cta--muted"
                disabled
              >
                Opens at {opensAtLabel}
              </button>
              <p className="next-call-card__note">
                You can join 10 minutes before the call.
              </p>
            </>
          )}

          <div
            className="next-call-mode-switcher"
            aria-label="Preview call timing states"
          >
            <button
              type="button"
              className={`mode-dot-btn ${
                liveCallMode === 'scheduled' ? 'mode-dot-btn--active' : ''
              }`.trim()}
              onClick={() => onChangeMode('scheduled')}
            >
              2h 15m
            </button>
            <button
              type="button"
              className={`mode-dot-btn ${
                liveCallMode === 'join_window' ? 'mode-dot-btn--active' : ''
              }`.trim()}
              onClick={() => onChangeMode('join_window')}
            >
              10m window
            </button>
            <button
              type="button"
              className={`mode-dot-btn ${
                liveCallMode === 'live' ? 'mode-dot-btn--active' : ''
              }`.trim()}
              onClick={() => onChangeMode('live')}
            >
              Live now
            </button>
          </div>
        </div>
      )}

      <button type="button" className="ai-summary-card" onClick={onViewAiLogs}>
        <div className="ai-summary-card__left">
          <Sparkles size={15} className="ai-summary-card__icon" />
          <span>
            Your AI agent spoke with <strong>2 brands</strong> — Zomato and
            Lenskart
          </span>
        </div>
        <span className="ai-summary-card__link">
          <span>View all</span>
          <ChevronRight size={14} />
        </span>
      </button>
    </aside>
  );
}
