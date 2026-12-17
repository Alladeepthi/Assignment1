import { AlertTriangle } from 'lucide-react';
import { PrimaryButton } from '../common/PrimaryButton';
import { SecondaryButton } from '../common/SecondaryButton';

export function UploadFailedModal({
  isOpen,
  title = 'Upload Failed',
  message = 'Something went wrong while uploading your photo.',
  onCancel,
  onTryAgain,
  retrying = false,
}) {
  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-failed-title"
    >
      <div className="upload-failed-modal">
        <h2 id="upload-failed-title" className="upload-failed-modal__title">
          {title}
        </h2>
        <p className="upload-failed-modal__subtitle">{message}</p>

        <div className="upload-failed-modal__preview" aria-hidden="true">
          <span className="upload-failed-modal__icon">
            <AlertTriangle size={18} />
          </span>
          <span>Upload Failed</span>
        </div>

        <div className="upload-failed-modal__actions">
          <SecondaryButton
            type="button"
            onClick={onCancel}
            disabled={retrying}
          >
            Cancel
          </SecondaryButton>
          <PrimaryButton
            type="button"
            onClick={onTryAgain}
            loading={retrying}
          >
            Try Again
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
}
