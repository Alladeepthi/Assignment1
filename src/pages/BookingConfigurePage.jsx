import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye } from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { PageHeader } from '../components/dashboard/PageHeader';
import { BookingPricingForm } from '../components/bookings/BookingPricingForm';
import { BookingAvailabilityForm } from '../components/bookings/BookingAvailabilityForm';
import { BookingRulesForm } from '../components/bookings/BookingRulesForm';
import { BookingSuccessState } from '../components/bookings/BookingSuccessState';
import { PrimaryButton } from '../components/common/PrimaryButton';
import { SecondaryButton } from '../components/common/SecondaryButton';
import { useBookings } from '../hooks/useBookings';

export function BookingConfigurePage() {
  const navigate = useNavigate();
  const { bookingState, completedStepsCount, saveBookingSettings } =
    useBookings();

  const [draft, setDraft] = useState(() =>
    structuredClone(bookingState.settings)
  );
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const toggleCallType = (type) => {
    setSavedSuccess(false);
    setDraft((prev) => ({
      ...prev,
      callTypes: {
        ...prev.callTypes,
        [type]: !prev.callTypes[type],
      },
    }));
    setErrors((prev) => ({ ...prev, callTypes: '' }));
  };

  const toggleDuration = (dur) => {
    setSavedSuccess(false);
    setDraft((prev) => {
      const exists = prev.durations.includes(dur);
      return {
        ...prev,
        durations: exists
          ? prev.durations.filter((d) => d !== dur)
          : [...prev.durations, dur],
      };
    });
    setErrors((prev) => ({ ...prev, durations: '' }));
  };

  const changePrice = (priceKey, value) => {
    setSavedSuccess(false);
    setDraft((prev) => ({
      ...prev,
      prices: {
        ...prev.prices,
        [priceKey]: value === '' ? '' : Number(value),
      },
    }));
    setErrors((prev) => {
      if (!prev.prices?.[priceKey]) return prev;
      const nextPrices = { ...prev.prices };
      delete nextPrices[priceKey];
      return { ...prev, prices: nextPrices };
    });
  };

  const toggleDay = (day) => {
    setSavedSuccess(false);
    setDraft((prev) => {
      const exists = prev.availability.days.includes(day);
      return {
        ...prev,
        availability: {
          ...prev.availability,
          days: exists
            ? prev.availability.days.filter((d) => d !== day)
            : [...prev.availability.days, day],
        },
      };
    });
    setErrors((prev) => ({ ...prev, days: '' }));
  };

  const changeAvailabilityField = (field, value) => {
    setSavedSuccess(false);
    setDraft((prev) => ({
      ...prev,
      availability: {
        ...prev.availability,
        [field]: value,
      },
    }));
    if (field === 'startTime' || field === 'endTime') {
      setErrors((prev) => ({ ...prev, timeRange: '' }));
    }
  };

  const changeRule = (field, value) => {
    setSavedSuccess(false);
    setDraft((prev) => ({
      ...prev,
      rules: {
        ...prev.rules,
        [field]: value,
      },
    }));
  };

  const validate = () => {
    const nextErrors = {};

    if (!draft.callTypes.video && !draft.callTypes.voice) {
      nextErrors.callTypes = 'Select at least one call type (Video or Voice).';
    }

    if (draft.durations.length === 0) {
      nextErrors.durations = 'Select at least one call duration.';
    }

    const priceErrors = {};
    const enabledTypes = ['video', 'voice'].filter((t) => draft.callTypes[t]);
    for (const type of enabledTypes) {
      for (const dur of draft.durations) {
        const key = `${type}_${dur}`;
        const val = Number(draft.prices[key]);
        if (!Number.isFinite(val) || val < 1) {
          priceErrors[key] = 'Enter a valid price in INR.';
        }
      }
    }
    if (Object.keys(priceErrors).length > 0) {
      nextErrors.prices = priceErrors;
    }

    if (draft.availability.days.length === 0) {
      nextErrors.days = 'Select at least one available weekday.';
    }

    if (
      !draft.availability.startTime ||
      !draft.availability.endTime ||
      draft.availability.endTime <= draft.availability.startTime
    ) {
      nextErrors.timeRange = 'End time must be later than start time.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      await saveBookingSettings(draft);
      setSavedSuccess(true);
    } finally {
      setSaving(false);
    }
  };

  const handlePreview = async () => {
    if (!validate()) return;
    await saveBookingSettings(draft);
    navigate('/dashboard/bookings/preview');
  };

  return (
    <DashboardLayout>
      <div className="bookings-page">
        <PageHeader
          backTo="/dashboard/bookings"
          backLabel="Back to Bookings"
          title="Set your hours & prices"
          subtitle="Configure your 1:1 call types, durations, INR pricing, and weekly availability."
        />

        {savedSuccess ? (
          <BookingSuccessState
            completedStepsCount={completedStepsCount}
            onBackToDashboard={() => navigate('/dashboard/bookings')}
            onPreviewPage={() => navigate('/dashboard/bookings/preview')}
          />
        ) : (
          <form className="config-card" onSubmit={handleSave} noValidate>
            <BookingPricingForm
              callTypes={draft.callTypes}
              durations={draft.durations}
              prices={draft.prices}
              onToggleCallType={toggleCallType}
              onToggleDuration={toggleDuration}
              onChangePrice={changePrice}
              errors={errors}
            />

            <div className="config-divider" />

            <BookingAvailabilityForm
              availability={draft.availability}
              onToggleDay={toggleDay}
              onChangeField={changeAvailabilityField}
              errors={errors}
            />

            <div className="config-divider" />

            <BookingRulesForm rules={draft.rules} onChangeRule={changeRule} />

            <div className="config-footer-actions">
              <SecondaryButton
                type="button"
                className="btn--auto"
                onClick={handlePreview}
                disabled={saving}
              >
                <Eye size={15} />
                <span>Preview Booking Page</span>
              </SecondaryButton>

              <PrimaryButton
                type="submit"
                className="btn--auto"
                loading={saving}
              >
                Save Settings
              </PrimaryButton>
            </div>
          </form>
        )}
      </div>
    </DashboardLayout>
  );
}
