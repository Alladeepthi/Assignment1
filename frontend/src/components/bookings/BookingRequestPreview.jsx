import { useState } from 'react';
import { Sparkles, Video } from 'lucide-react';
import { formatOffsetDateLabel } from '../../utils/availabilityUtils';

export function BookingRequestPreview() {
  const [previewState, setPreviewState] = useState('pending');
  const sampleDate = formatOffsetDateLabel(1);

  return (
    <div className="booking-preview-stack" aria-label="Sample booking request illustration">
      <div className="booking-preview-card">
        <div className="booking-preview-card__top">
          <div className="booking-preview-card__person">
            <span className="booking-preview-card__avatar" aria-hidden="true">
              PS
            </span>
            <div>
              <div className="booking-preview-card__name">Priya Sharma</div>
              <div className="booking-preview-card__meta">
                <Video size={12} aria-hidden="true" />
                <span>Video · 30 min · {sampleDate} · 4:00 PM</span>
              </div>
            </div>
          </div>

          <div className="booking-preview-card__price">₹1,500</div>
        </div>

        <div className="booking-preview-card__actions">
          <button
            type="button"
            className={`booking-preview-btn booking-preview-btn--decline ${
              previewState === 'declined' ? 'booking-preview-btn--selected' : ''
            }`.trim()}
            onClick={() =>
              setPreviewState((prev) =>
                prev === 'declined' ? 'pending' : 'declined'
              )
            }
          >
            {previewState === 'declined' ? 'Declined' : 'Decline'}
          </button>
          <button
            type="button"
            className={`booking-preview-btn booking-preview-btn--accept ${
              previewState === 'accepted' ? 'booking-preview-btn--selected' : ''
            }`.trim()}
            onClick={() =>
              setPreviewState((prev) =>
                prev === 'accepted' ? 'pending' : 'accepted'
              )
            }
          >
            {previewState === 'accepted' ? 'Accepted ✓' : 'Accept'}
          </button>
        </div>
      </div>

      <div className="booking-collab-toast">
        <span className="booking-collab-toast__icon" aria-hidden="true">
          <Sparkles size={13} />
        </span>
        <span className="booking-collab-toast__text">Nike wants a collab!</span>
      </div>
    </div>
  );
}
