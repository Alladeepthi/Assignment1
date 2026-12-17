import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { AuthLayout } from '../layouts/AuthLayout';
import { AuthCard } from '../components/authentication/AuthCard';
import { OTPInput } from '../components/authentication/OTPInput';
import { PrimaryButton } from '../components/common/PrimaryButton';
import { useAuth } from '../hooks/useAuth';

const RESEND_SECONDS = 30;

export function OTPVerificationPage() {
  const navigate = useNavigate();
  const { state, verifyOtp, sendPhoneOtp } = useAuth();

  const [code, setCode] = useState('');
  const [countdown, setCountdown] = useState(RESEND_SECONDS);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const [resentNotice, setResentNotice] = useState('');

  useEffect(() => {
    if (countdown <= 0) return undefined;
    const timer = setInterval(() => {
      setCountdown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  const handleVerify = async (e) => {
    e.preventDefault();
    if (code.length !== 6) {
      setError('Please enter the complete 6-digit code.');
      return;
    }

    setError('');
    setResentNotice('');
    setVerifying(true);
    try {
      const user = await verifyOtp(code);
      navigate(
        user?.onboardingComplete ? '/dashboard' : '/onboarding/profile',
        { replace: true }
      );
    } catch (err) {
      setError(
        err.message || 'Incorrect verification code. Please try again.'
      );
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    if (countdown > 0 || resending) return;
    setError('');
    setResentNotice('');
    setResending(true);
    try {
      await sendPhoneOtp({
        countryCode: state.countryCode,
        phone: state.phone,
      });
      setCode('');
      setCountdown(RESEND_SECONDS);
      setResentNotice('A new verification code has been sent.');
    } catch {
      setError('Failed to resend code. Please try again.');
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthLayout>
      <AuthCard
        onBack={() => navigate('/auth/phone')}
        backLabel="Change number"
        title="Enter verification code"
        subtitle={`We sent a 6-digit code to ${state.otpTarget?.value || ''}`}
      >
        <form className="form-stack" onSubmit={handleVerify} noValidate>
          {resentNotice && (
            <div className="alert-box alert-box--success" role="status">
              <span>{resentNotice}</span>
            </div>
          )}

          <OTPInput
            value={code}
            onChange={(val) => {
              setCode(val);
              if (error) setError('');
            }}
            hasError={Boolean(error)}
            disabled={verifying}
          />

          {error && (
            <div className="otp-error-row">
              <span className="field__error" role="alert">
                <AlertCircle
                  size={13}
                  style={{ flexShrink: 0, marginTop: '2px' }}
                />
                <span>{error}</span>
              </span>
            </div>
          )}

          <PrimaryButton
            type="submit"
            disabled={code.length !== 6}
            loading={verifying}
          >
            Verify
          </PrimaryButton>
        </form>

        <div className="otp-resend-row">
          <span>Didn&apos;t receive a code?</span>
          {countdown > 0 ? (
            <span>Resend in 0:{String(countdown).padStart(2, '0')}</span>
          ) : (
            <button
              type="button"
              className="btn-link btn-link--accent"
              onClick={handleResend}
              disabled={resending}
            >
              {resending ? 'Sending...' : 'Resend Code'}
            </button>
          )}
        </div>
      </AuthCard>
    </AuthLayout>
  );
}
