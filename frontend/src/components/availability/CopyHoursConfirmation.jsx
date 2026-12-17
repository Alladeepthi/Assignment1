import { AlertTriangle } from 'lucide-react';
import { WEEKDAY_LABELS } from '../../utils/availabilityUtils';
import { PrimaryButton } from '../common/PrimaryButton';
import { SecondaryButton } from '../common/SecondaryButton';

export function CopyHoursConfirmation({
  isOpen,
  sourceDay,
  conflictingDays = [],
  targetDays = [],
  onCancel,
  onConfirm,
}) {
  if (!isOpen) return null;

  const formattedConflicts = conflictingDays
    .map((d) => WEEKDAY_LABELS[d])
    .join(', ');

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="copy-confirm-title"
    >
      <div className="confirm-modal">
        <div className="confirm-modal__icon" aria-hidden="true">
          <AlertTriangle size={18} />
        </div>

        <h2 id="copy-confirm-title" className="confirm-modal__title">
          Overwrite existing hours?
        </h2>

        <p className="confirm-modal__desc">
          Copying <strong>{WEEKDAY_LABELS[sourceDay]}</strong> hours will
          replace existing availability on{' '}
          <strong>{formattedConflicts}</strong> (
          {targetDays.length} {targetDays.length === 1 ? 'day' : 'days'} total).
        </p>

        <div className="confirm-modal__actions">
          <SecondaryButton type="button" onClick={onCancel}>
            Cancel
          </SecondaryButton>
          <PrimaryButton type="button" onClick={onConfirm}>
            Confirm Copy
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
}
