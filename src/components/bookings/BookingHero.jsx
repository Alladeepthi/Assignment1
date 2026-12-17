import { ArrowUpRight } from 'lucide-react';
import { BookingRequestPreview } from './BookingRequestPreview';

export function BookingHero({ onSetupBookings, isConfigured = false }) {
  return (
    <section className="booking-hero" aria-label="Bookings overview">
      <div className="booking-hero__rings" aria-hidden="true">
        <span className="booking-hero__ring booking-hero__ring--lg" />
        <span className="booking-hero__ring booking-hero__ring--md" />
        <span className="booking-hero__ring booking-hero__ring--sm" />
      </div>

      <div className="booking-hero__grid">
        <div className="booking-hero__content">
          <div className="booking-hero__eyebrow">BOOKINGS · 1:1 CALLS</div>

          <h2 className="booking-hero__title">
            Get paid for your time,
            <br />
            and let brands come to you
          </h2>

          <p className="booking-hero__desc">
            Fans book paid video or voice calls with you. Brands also book calls
            to talk collabs. You set the hours and prices — and approve every
            request.
          </p>

          <div className="booking-hero__cta-wrap">
            <button
              type="button"
              className="booking-hero__cta"
              onClick={onSetupBookings}
            >
              <span>{isConfigured ? 'Manage bookings' : 'Set up bookings'}</span>
              <ArrowUpRight size={16} />
            </button>

            <p className="booking-hero__note">
              Takes about 3 minutes. Nothing goes live until you share your link.
            </p>
          </div>
        </div>

        <div className="booking-hero__visual">
          <BookingRequestPreview />
        </div>
      </div>
    </section>
  );
}
