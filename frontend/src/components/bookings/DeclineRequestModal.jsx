import { useState } from 'react';
import { Wallet, X } from 'lucide-react';
import { SecondaryButton } from '../common/SecondaryButton';

const DECLINE_REASONS = [
  "I'm not available then",
  'Not something I offer',
  'Fully booked this week',
  'Other',
];

export function DeclineRequestModal({ request, onClose, onConfirmDecline }) {
  const [reason, setReason] = useState(DECLINE_REASONS[0]);
  const [message, setMessage] = useState('');
  const [sendBookingLink, setSendBookingLink] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  if (!request) return null;

  const firstName = request.callerName.split(' ')[0] || request.callerName;
  const startTimeShort = String(request.timeLabel || '').split('–')[0].trim();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onConfirmDecline(request, {
        reason,
        message: message.trim(),
        sendBookingLink,
      });
      setReason(DECLINE_REASONS[0]);
      setMessage('');
      setSendBookingLink(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="decline-modal-title"
    >
      <div className="decline-modal">
        <button
          type="button"
          className="confirm-modal__close"
          onClick={onClose}
          disabled={submitting}
          aria-label="Close modal"
        >
          <X size={16} />
        </button>

        <div className="decline-modal__header">
          <h2 id="decline-modal-title" className="heading-md">
            Decline {firstName}&apos;s request?
          </h2>
          <p className="text-caption" style={{ marginTop: '3px' }}>
            {request.dateLabel} · {startTimeShort || request.timeLabel} ·{' '}
            {request.callType} · {request.duration} min · ₹
            {Number(request.price).toLocaleString('en-IN')}
          </p>
        </div>

        <form className="form-stack" onSubmit={handleSubmit}>
          <div className="config-field-group">
            <span className="text-label">Reason</span>
            <div className="chip-row">
              {DECLINE_REASONS.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`reason-pill ${
                    reason === item ? 'reason-pill--active' : ''
                  }`.trim()}
                  onClick={() => setReason(item)}
                  aria-pressed={reason === item}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <label htmlFor="decline-message" className="field__label">
              Message for {firstName}{' '}
              <span className="text-caption">(optional)</span>
            </label>
            <span className="text-caption">
              {firstName} will see this. A short note on why helps.
            </span>
            <div style={{ position: 'relative' }}>
              <textarea
                id="decline-message"
                rows={3}
                maxLength={300}
                className="field__textarea"
                style={{ paddingBottom: '22px' }}
                placeholder={`e.g. "So sorry ${firstName}, I'm travelling that day — would love to chat another time!"`}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              <span className="textarea-counter">{message.length} / 300</span>
            </div>
          </div>

          <label className="decline-checkbox-row">
            <input
              type="checkbox"
              checked={sendBookingLink}
              onChange={(e) => setSendBookingLink(e.target.checked)}
            />
            <div>
              <div className="text-label">
                Send my booking link so {firstName} can pick another time
              </div>
              <div className="text-caption">
                They&apos;ll see your open times for the next 30 days.
              </div>
            </div>
          </label>

          <div className="refund-info-strip">
            <Wallet size={14} style={{ flexShrink: 0 }} />
            <span>
              {firstName} gets ₹{Number(request.price).toLocaleString('en-IN')}{' '}
              back automatically. The slot opens up for others.
            </span>
          </div>

          <div className="unavail-modal__actions-right">
            <SecondaryButton
              type="button"
              className="btn--auto"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </SecondaryButton>
            <button
              type="submit"
              className="btn btn--auto btn--danger"
              disabled={submitting}
            >
              {submitting ? 'Declining...' : 'Decline request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
