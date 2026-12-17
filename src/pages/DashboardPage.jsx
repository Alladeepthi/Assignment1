import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Palette,
  UserPen,
} from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { PageHeader } from '../components/dashboard/PageHeader';
import { PrimaryButton } from '../components/common/PrimaryButton';
import { SecondaryButton } from '../components/common/SecondaryButton';
import { useAuth } from '../hooks/useAuth';
import { useBookings } from '../hooks/useBookings';

export function DashboardPage() {
  const navigate = useNavigate();
  const { state } = useAuth();
  const { completedStepsCount } = useBookings();

  const { profile, website, email, phone, countryCode } = state;
  const fullName =
    [profile?.firstName, profile?.lastName].filter(Boolean).join(' ') ||
    'Creator';
  const username = profile?.username || 'creator';
  const initials =
    [profile?.firstName?.[0], profile?.lastName?.[0]]
      .filter(Boolean)
      .join('')
      .toUpperCase() || 'C';

  return (
    <DashboardLayout>
      <div className="bookings-page">
        <PageHeader
          title={`Welcome back, ${profile?.firstName || 'Creator'}`}
          subtitle="Manage your creator website, bookings, and account overview."
        />

        <div
          className="alert-box alert-box--success"
          role="status"
          style={{ alignItems: 'center' }}
        >
          <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
          <span>
            Your creator account and website setup are ready on{' '}
            <strong>creators.app/{username}</strong>.
          </span>
        </div>

        <section className="dashboard-card">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '16px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              {profile?.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={fullName}
                  style={{
                    width: '60px',
                    height: '60px',
                    borderRadius: '9999px',
                    objectFit: 'cover',
                    border: '1px solid var(--color-border)',
                  }}
                />
              ) : (
                <div
                  style={{
                    width: '60px',
                    height: '60px',
                    borderRadius: '9999px',
                    backgroundColor: 'var(--color-secondary-soft)',
                    color: 'var(--color-secondary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '18px',
                    fontWeight: 600,
                  }}
                >
                  {initials}
                </div>
              )}

              <div>
                <h2 className="heading-lg">{fullName}</h2>
                <p className="text-subtitle">
                  @{username} · {email || `${countryCode} ${phone}`}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <SecondaryButton
                type="button"
                className="btn--auto"
                onClick={() => navigate('/onboarding/profile')}
              >
                <UserPen size={15} />
                <span>Edit Profile</span>
              </SecondaryButton>

              <PrimaryButton
                type="button"
                variant="accent"
                className="btn--auto"
                onClick={() => navigate('/onboarding/website-preview')}
              >
                <Palette size={15} />
                <span>Customize Website</span>
              </PrimaryButton>
            </div>
          </div>
        </section>

        <section className="dashboard-card">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '16px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '10px',
                  backgroundColor: 'var(--color-surface)',
                  border: '1px solid var(--color-border)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Calendar size={18} />
              </span>
              <div>
                <h2 className="heading-md">1:1 Bookings Setup</h2>
                <p className="text-subtitle">
                  Get booked for paid video or voice calls by fans and brands (
                  {completedStepsCount} of 2 done).
                </p>
              </div>
            </div>

            <PrimaryButton
              type="button"
              className="btn--auto"
              onClick={() => navigate('/dashboard/bookings')}
            >
              <span>Open Bookings</span>
              <ArrowRight size={15} />
            </PrimaryButton>
          </div>
        </section>

        <section className="dashboard-card">
          <h2 className="heading-md" style={{ marginBottom: '12px' }}>
            Website Summary
          </h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '16px',
            }}
          >
            <div>
              <div className="text-caption">Public Handle</div>
              <div
                style={{
                  fontWeight: 500,
                  marginTop: '4px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <span>creators.app/{username}</span>
                <ExternalLink size={13} color="#777777" />
              </div>
            </div>

            <div>
              <div className="text-caption">Selected Layout</div>
              <div
                style={{
                  fontWeight: 500,
                  marginTop: '4px',
                  textTransform: 'capitalize',
                }}
              >
                {website?.layout || 'classic'}
              </div>
            </div>

            <div>
              <div className="text-caption">Accent Color</div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginTop: '4px',
                  fontWeight: 500,
                }}
              >
                <span
                  style={{
                    width: '14px',
                    height: '14px',
                    borderRadius: '9999px',
                    backgroundColor: website?.accentColor || '#6236FF',
                  }}
                />
                <span>{website?.accentColor || '#6236FF'}</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
