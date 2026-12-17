import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Globe,
  Info,
  Phone,
  ShieldCheck,
  Video,
  X,
} from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { PageHeader } from '../components/dashboard/PageHeader';
import { Header } from '../components/common/Header';
import { InputField } from '../components/common/InputField';
import { PrimaryButton } from '../components/common/PrimaryButton';
import { SecondaryButton } from '../components/common/SecondaryButton';
import { useAuth } from '../hooks/useAuth';
import { useBookings } from '../hooks/useBookings';
import {
  WEEKDAY_KEYS,
  formatOffsetDateLabel,
  formatTime12h,
} from '../utils/availabilityUtils';

export function BookingPreviewPage({ standalone = false }) {
  const navigate = useNavigate();
  const { username: routeUsername } = useParams();
  const { state: authState } = useAuth();
  const { bookingState, createBookingRequest } = useBookings();

  const slotOptions = [
    `${formatOffsetDateLabel(1)} · 4:00 – 4:30 PM`,
    `${formatOffsetDateLabel(2)} · 11:00 – 11:30 AM`,
    `${formatOffsetDateLabel(3)} · 12:00 – 12:30 PM`,
  ];

  const [selectedOffer, setSelectedOffer] = useState(null);
  const [callerName, setCallerName] = useState('');
  const [callerHandle, setCallerHandle] = useState('');
  const [selectedSlot, setSelectedSlot] = useState(slotOptions[0]);
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedRequest, setSubmittedRequest] = useState(null);

  const { profile } = authState;
  const { settings, availabilityConfig } = bookingState;
  const fullName =
    [profile?.firstName, profile?.lastName].filter(Boolean).join(' ') ||
    routeUsername ||
    'Creator';
  const username = routeUsername || profile?.username || 'creator';
  const initials =
    fullName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || 'C';

  const activeOffers = [];
  for (const type of ['video', 'voice']) {
    if (!settings.callTypes?.[type]) continue;
    for (const dur of [...(settings.durations || [])].sort((a, b) => a - b)) {
      const key = `${type}_${dur}`;
      const price = Number(settings.prices?.[key]);
      if (price > 0) {
        activeOffers.push({
          key,
          type,
          duration: dur,
          price,
        });
      }
    }
  }

  const activeDaySummary = WEEKDAY_KEYS.filter(
    (d) => (availabilityConfig?.weeklyHours?.[d] || []).length > 0
  )
    .map((d) => d.slice(0, 3).replace(/^./, (c) => c.toUpperCase()))
    .join(', ');

  const firstActiveDay = WEEKDAY_KEYS.find(
    (d) => (availabilityConfig?.weeklyHours?.[d] || []).length > 0
  );
  const sampleSlot = firstActiveDay
    ? availabilityConfig.weeklyHours[firstActiveDay][0]
    : null;

  const handleBookSubmit = async (e) => {
    e.preventDefault();
    if (!callerName.trim()) {
      setFormError('Please enter your name.');
      return;
    }

    setFormError('');
    setSubmitting(true);
    try {
      const [datePart, timePart] = selectedSlot.split(' · ');
      const created = await createBookingRequest({
        callerName: callerName.trim(),
        callerHandle: callerHandle.trim() || '@creator',
        callType: selectedOffer.type,
        duration: selectedOffer.duration,
        dateLabel: datePart || formatOffsetDateLabel(1),
        timeLabel: timePart || '4:00 – 4:30 PM',
        price: selectedOffer.price,
        note: note.trim(),
      });
      setSubmittedRequest(created);
      setSelectedOffer(null);
      setCallerName('');
      setCallerHandle('');
      setNote('');
    } finally {
      setSubmitting(false);
    }
  };

  const content = (
    <div className="bookings-page">
      <PageHeader
        backTo={standalone ? undefined : '/dashboard/bookings'}
        backLabel="Back to Bookings"
        title={standalone ? `${fullName} · 1:1 Calls` : 'Booking Page Preview'}
        subtitle={`Book a 1:1 call on creator.link/${username}`}
        rightSlot={
          !standalone && (
            <SecondaryButton
              type="button"
              className="btn--auto"
              onClick={() => navigate('/dashboard/bookings/availability')}
            >
              Edit Availability
            </SecondaryButton>
          )
        }
      />

      {submittedRequest ? (
        <section className="booking-status-confirm" role="status">
          <div className="booking-success-card__icon" aria-hidden="true">
            <CheckCircle2 size={24} />
          </div>
          <span className="respond-pill" style={{ marginBottom: '10px' }}>
            <Clock size={11} />
            <span>Status: Needs creator response (Respond in 48h)</span>
          </span>
          <h2 className="heading-lg">Booking request sent to {fullName}</h2>
          <p className="text-subtitle" style={{ marginTop: '6px', maxWidth: '480px' }}>
            {submittedRequest.callType} · {submittedRequest.duration} min ·{' '}
            {submittedRequest.dateLabel} · {submittedRequest.timeLabel} · ₹
            {Number(submittedRequest.price).toLocaleString('en-IN')}
          </p>

          <div className="booking-success-card__actions">
            <SecondaryButton
              type="button"
              className="btn--auto"
              onClick={() => setSubmittedRequest(null)}
            >
              Book another call
            </SecondaryButton>

            <PrimaryButton
              type="button"
              className="btn--auto"
              onClick={() => navigate('/dashboard/bookings')}
            >
              View status in Bookings
            </PrimaryButton>
          </div>
        </section>
      ) : (
        <>
          <div className="info-banner">
            <Info size={15} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>
              Select any call card below to submit a mock booking request and
              see its live status in the creator Bookings dashboard.
            </span>
          </div>

          <section className="booking-public-preview">
            <div className="booking-public-preview__header">
              {profile?.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={fullName}
                  className="booking-public-preview__avatar"
                />
              ) : (
                <div className="booking-public-preview__avatar booking-public-preview__avatar--initials">
                  {initials}
                </div>
              )}
              <div>
                <h2 className="heading-lg">{fullName}</h2>
                <p className="text-subtitle">
                  @{username} · 1:1 Video &amp; Voice Calls
                </p>
              </div>
            </div>

            <div className="booking-public-preview__meta">
              <span className="meta-pill">
                <Clock size={13} />
                <span>
                  {activeDaySummary || 'No active days'}
                  {sampleSlot
                    ? ` · e.g. ${formatTime12h(
                        sampleSlot.startTime
                      )}–${formatTime12h(sampleSlot.endTime)}`
                    : ''}
                </span>
              </span>
              <span className="meta-pill">
                <Globe size={13} />
                <span>
                  {availabilityConfig?.timezone ||
                    settings.availability.timezone}
                </span>
              </span>
              <span className="meta-pill">
                <ShieldCheck size={13} />
                <span>
                  {availabilityConfig?.bookingRules?.noticeBeforeBooking ?? 24}h
                  notice ·{' '}
                  {availabilityConfig?.bookingRules?.breakBetweenCalls ?? 15}m
                  break
                </span>
              </span>
            </div>

            <div className="booking-offer-grid">
              {activeOffers.map((offer) => {
                const Icon = offer.type === 'video' ? Video : Phone;
                return (
                  <div key={offer.key} className="booking-offer-card">
                    <div className="booking-offer-card__top">
                      <span className="booking-offer-card__type">
                        <Icon size={15} />
                        <span>
                          {offer.type === 'video' ? 'Video Call' : 'Voice Call'}
                        </span>
                      </span>
                      <span className="booking-offer-card__price">
                        ₹{offer.price.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="text-caption">
                      {offer.duration} minutes · Book up to{' '}
                      {availabilityConfig?.bookingRules?.bookUpToDays ?? 30} days
                      ahead
                    </div>
                    <PrimaryButton
                      type="button"
                      className="btn--auto"
                      style={{
                        marginTop: '12px',
                        height: '36px',
                        fontSize: '12px',
                        width: '100%',
                      }}
                      onClick={() => {
                        setFormError('');
                        setSelectedOffer(offer);
                      }}
                    >
                      Request Booking
                    </PrimaryButton>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}

      {selectedOffer && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Request a booking"
        >
          <div className="unavail-modal">
            <button
              type="button"
              className="confirm-modal__close"
              onClick={() => setSelectedOffer(null)}
              aria-label="Close modal"
            >
              <X size={16} />
            </button>

            <div className="unavail-modal__header">
              <h2 className="heading-md">
                Request {selectedOffer.type === 'video' ? 'Video' : 'Voice'} Call
              </h2>
              <p className="text-subtitle" style={{ marginTop: '4px' }}>
                {selectedOffer.duration} min · ₹
                {selectedOffer.price.toLocaleString('en-IN')}
              </p>
            </div>

            <form className="form-stack" onSubmit={handleBookSubmit} noValidate>
              <InputField
                label="Your Name"
                placeholder="e.g. Priya Sharma"
                value={callerName}
                onChange={(e) => setCallerName(e.target.value)}
                error={formError}
              />

              <InputField
                label="Instagram or Handle"
                placeholder="@priya.wellness"
                value={callerHandle}
                onChange={(e) => setCallerHandle(e.target.value)}
              />

              <div className="field">
                <label htmlFor="book-slot" className="field__label">
                  Preferred Time Slot
                </label>
                <select
                  id="book-slot"
                  className="field__input"
                  value={selectedSlot}
                  onChange={(e) => setSelectedSlot(e.target.value)}
                >
                  {slotOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="book-note" className="field__label">
                  Agenda / Note (optional)
                </label>
                <textarea
                  id="book-note"
                  rows={2}
                  className="field__textarea"
                  placeholder="What would you like to discuss?"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </div>

              <div className="unavail-modal__actions-right">
                <SecondaryButton
                  type="button"
                  className="btn--auto"
                  onClick={() => setSelectedOffer(null)}
                >
                  Cancel
                </SecondaryButton>
                <PrimaryButton
                  type="submit"
                  className="btn--auto"
                  loading={submitting}
                >
                  Confirm Request
                </PrimaryButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );

  if (standalone) {
    return (
      <div
        className="landing-page"
        style={{ minHeight: '100vh', backgroundColor: 'var(--color-surface)' }}
      >
        <Header />
        <main className="dashboard-workspace" style={{ maxWidth: '880px' }}>
          {content}
        </main>
      </div>
    );
  }

  return <DashboardLayout>{content}</DashboardLayout>;
}
