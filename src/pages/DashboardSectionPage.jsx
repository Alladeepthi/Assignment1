import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { PageHeader } from '../components/dashboard/PageHeader';
import { PrimaryButton } from '../components/common/PrimaryButton';

export function DashboardSectionPage({ title, subtitle }) {
  const navigate = useNavigate();

  return (
    <DashboardLayout>
      <div className="bookings-page">
        <PageHeader title={title} subtitle={subtitle} />

        <section className="dashboard-card">
          <h2 className="heading-md">{title}</h2>
          <p className="text-subtitle" style={{ marginTop: '6px', maxWidth: '520px' }}>
            This section is part of the Creator Platform navigation. Currently
            the active module ready for configuration is{' '}
            <strong>Bookings</strong>.
          </p>

          <div style={{ marginTop: '20px' }}>
            <PrimaryButton
              type="button"
              className="btn--auto"
              onClick={() => navigate('/dashboard/bookings')}
            >
              <span>Go to Bookings</span>
              <ArrowRight size={15} />
            </PrimaryButton>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
