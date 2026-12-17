import { Phone, Radio, TrendingUp, Video, CalendarCheck } from 'lucide-react';

const STAT_CARDS = [
  { id: 'streams', label: 'Total live streams', value: '1,000', icon: Radio },
  { id: 'video', label: 'Total video calls', value: '1,000', icon: Video },
  { id: 'audio', label: 'Total audio calls', value: '1,000', icon: Phone },
  { id: 'bookings', label: 'Total bookings', value: '1,000', icon: CalendarCheck },
];

export function BookingStatsRow() {
  return (
    <section className="booking-stats-grid" aria-label="Booking metrics">
      {STAT_CARDS.map((card) => {
        const Icon = card.icon;
        return (
          <article key={card.id} className="booking-stat-card">
            <div className="booking-stat-card__box">
              <div className="booking-stat-card__label">
                <span className="booking-stat-card__icon" aria-hidden="true">
                  <Icon size={12} />
                </span>
                <span>{card.label}</span>
              </div>
              <div className="booking-stat-card__value">{card.value}</div>
            </div>

            <div className="booking-stat-card__trend">
              <TrendingUp size={12} className="booking-stat-card__trend-icon" />
              <span className="booking-stat-card__delta">+12</span>
              <span>from last week</span>
            </div>
          </article>
        );
      })}
    </section>
  );
}
