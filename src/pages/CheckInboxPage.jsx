import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MailCheck } from 'lucide-react';
import { AuthLayout } from '../layouts/AuthLayout';
import { AuthCard } from '../components/authentication/AuthCard';
import { PrimaryButton } from '../components/common/PrimaryButton';
import { useAuth } from '../hooks/useAuth';

export function CheckInboxPage() {
  const navigate = useNavigate();
  const { state, requestPasswordReset } = useAuth();
  const [resending, setResending] = useState(false);
  const [resent, setResent] = useState(false);

  const handleResend = async () => {
    if (!state.resetEmail || resending) return;
    setResending(true);
    try {
      await requestPasswordReset(state.resetEmail);
      setResent(true);
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthLayout>
      <AuthCard>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              width: '52px',
              height: '52px',
              borderRadius: '9999px',
              backgroundColor: 'var(--color-secondary-soft)',
              color: 'var(--color-secondary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '16px',
            }}
            aria-hidden="true"
          >
            <MailCheck size={24} />
          </div>

          <h1 className="auth-card__title">Check your inbox</h1>
          <p className="auth-card__subtitle" style={{ marginBottom: '20px' }}>
            We sent a password reset link to{' '}
            <strong style={{ color: 'var(--color-text-primary)' }}>
              {state.resetEmail}
            </strong>
            .
          </p>

          {resent && (
            <div
              className="alert-box alert-box--success"
              style={{ width: '100%', marginBottom: '16px', textAlign: 'left' }}
              role="status"
            >
              <span>Reset email resent to {state.resetEmail}.</span>
            </div>
          )}

          <PrimaryButton
            type="button"
            onClick={() => navigate('/auth/email?mode=login')}
          >
            Back to Login
          </PrimaryButton>

          <div className="otp-resend-row">
            <span>Didn&apos;t see the email?</span>
            <button
              type="button"
              className="btn-link btn-link--accent"
              onClick={handleResend}
              disabled={resending}
            >
              {resending ? 'Sending...' : 'Resend link'}
            </button>
          </div>
        </div>
      </AuthCard>
    </AuthLayout>
  );
}

