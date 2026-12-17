import { AlertTriangle } from 'lucide-react';
import { SecondaryButton } from '../common/SecondaryButton';

export function CancelAllCallsModal({
  isOpen,
  callsCount = 0,
  onClose,
  onConfirm,
  submitting = false,
}) {
  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cancel-all-title"
    >
      <div className="confirm-modal">
        <div className="confirm-modal__icon" aria-hidden="true">
          <AlertTriangle size={18} />
        </div>

        <h2 id="cancel-all-title" className="confirm-modal__title">
          Cancel all upcoming calls?
        </h2>

        <p className="confirm-modal__desc">
          All <strong>{callsCount}</strong> upcoming{' '}
          {callsCount === 1 ? 'call' : 'calls'} will be cancelled and callers
          will be refunded automatically.
        </p>

        <div className="confirm-modal__actions">
          <SecondaryButton
            type="button"
            onClick={onClose}
            disabled={submitting}
          >
            Keep calls
          </SecondaryButton>
          <button
            type="button"
            className="btn btn--danger"
            disabled={submitting}
            onClick={onConfirm}
          >
            {submitting ? 'Cancelling...' : 'Cancel all calls'}
          </button>
        </div>
      </div>
    </div>
  );
}
