export function BookingRulesForm({ rules, onChangeRule }) {
  return (
    <section className="config-section">
      <div className="config-section__header">
        <h2 className="heading-md">Booking Rules</h2>
        <p className="text-subtitle">
          Control lead time, call buffers, and approval preferences.
        </p>
      </div>

      <div className="config-grid-2">
        <div className="field">
          <label htmlFor="min-notice" className="field__label">
            Minimum Booking Notice
          </label>
          <select
            id="min-notice"
            className="field__input"
            value={rules.minNoticeHours}
            onChange={(e) =>
              onChangeRule('minNoticeHours', Number(e.target.value))
            }
          >
            <option value={2}>2 hours before call</option>
            <option value={12}>12 hours before call</option>
            <option value={24}>24 hours before call</option>
            <option value={48}>48 hours before call</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="buffer-time" className="field__label">
            Buffer Between Calls
          </label>
          <select
            id="buffer-time"
            className="field__input"
            value={rules.bufferMinutes}
            onChange={(e) =>
              onChangeRule('bufferMinutes', Number(e.target.value))
            }
          >
            <option value={0}>No buffer</option>
            <option value={10}>10 minutes</option>
            <option value={15}>15 minutes</option>
            <option value={30}>30 minutes</option>
          </select>
        </div>
      </div>

      <label className="rule-toggle-row">
        <div>
          <div className="text-label">Require manual request approval</div>
          <div className="text-caption">
            Review and accept or decline every call request before it is confirmed.
          </div>
        </div>
        <input
          type="checkbox"
          className="switch-input"
          checked={Boolean(rules.requireApproval)}
          onChange={(e) => onChangeRule('requireApproval', e.target.checked)}
        />
      </label>
    </section>
  );
}
