import { CheckCircle2, Eye } from 'lucide-react';
import { PrimaryButton } from '../common/PrimaryButton';
import { SecondaryButton } from '../common/SecondaryButton';

export function BookingSuccessState({
  completedStepsCount = 1,
  onBackToDashboard,
  onPreviewPage,
}) {
  return (
    <div className="booking-success-card" role="status">
      <div className="booking-success-card__icon" aria-hidden="true">
        <CheckCircle2 size={24} />
      </div>

      <h2 className="heading-lg">Booking hours &amp; prices saved</h2>
      <p className="text-subtitle" style={{ maxWidth: '460px', marginTop: '6px' }}>
        Your availability, call formats, and INR pricing are saved. Setup
        progress is now <strong>{completedStepsCount} of 2 done</strong>.
      </p>

      <div className="booking-success-card__actions">
        <SecondaryButton
          type="button"
          className="btn--auto"
          onClick={onPreviewPage}
        >
          <Eye size={15} />
          <span>Preview Booking Page</span>
        </SecondaryButton>

        <PrimaryButton
          type="button"
          className="btn--auto"
          onClick={onBackToDashboard}
        >
          Back to Bookings
        </PrimaryButton>
      </div>
    </div>
  );
}
