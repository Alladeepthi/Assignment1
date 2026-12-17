import { PrimaryButton } from '../common/PrimaryButton';
import { SecondaryButton } from '../common/SecondaryButton';

export function UnsavedChangesModal({
  isOpen,
  saving = false,
  onCancel,
  onDiscard,
  onSaveChanges,
}) {
  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="unsaved-modal-title"
    >
      <div className="unsaved-modal">
        <h2 id="unsaved-modal-title" className="unsaved-modal__title">
          Save changes to availability?
        </h2>
        <p className="unsaved-modal__desc">
          You changed your weekly hours. If you leave now, these changes
          won&apos;t be saved.
        </p>

        <div className="unsaved-modal__actions">
          <SecondaryButton
            type="button"
            onClick={onDiscard}
            disabled={saving}
          >
            Discard
          </SecondaryButton>
          <PrimaryButton
            type="button"
            loading={saving}
            onClick={onSaveChanges}
          >
            Save and leave
          </PrimaryButton>
        </div>

        <button
          type="button"
          className="unsaved-modal__keep"
          onClick={onCancel}
          disabled={saving}
        >
          Keep editing
        </button>
      </div>
    </div>
  );
}
