import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { PageHeader } from '../components/dashboard/PageHeader';
import { AIBrandCallSetup } from '../components/bookings/AIBrandCallSetup';
import { useBookings } from '../hooks/useBookings';

export function BookingAiSetupPage() {
  const navigate = useNavigate();
  const { bookingState, saveAiBrandCalls, skipAiBrandCalls } = useBookings();
  const [saving, setSaving] = useState(false);

  const handleSave = async (config) => {
    setSaving(true);
    try {
      await saveAiBrandCalls(config);
      navigate('/dashboard/bookings');
    } finally {
      setSaving(false);
    }
  };

  const handleSkip = async () => {
    await skipAiBrandCalls();
    navigate('/dashboard/bookings');
  };

  return (
    <DashboardLayout>
      <div className="bookings-page">
        <PageHeader
          backTo="/dashboard/bookings"
          backLabel="Back to Bookings"
          title="Let AI take brand calls"
          subtitle="Optionally configure how brand partnership calls are screened before reaching you."
        />

        <AIBrandCallSetup
          initialConfig={bookingState.aiBrandCalls}
          onSave={handleSave}
          onSkip={handleSkip}
          saving={saving}
        />
      </div>
    </DashboardLayout>
  );
}
