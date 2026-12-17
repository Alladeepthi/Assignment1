import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Smartphone } from 'lucide-react';
import { AuthLayout } from '../layouts/AuthLayout';
import { AuthCard } from '../components/authentication/AuthCard';
import { InputField } from '../components/common/InputField';
import { PrimaryButton } from '../components/common/PrimaryButton';
import { SocialLoginButton } from '../components/authentication/SocialLoginButton';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { useAuth } from '../hooks/useAuth';
import { authService } from '../services/authService';
import { isValidEmail, validateEmail } from '../utils/validation';

export function AuthenticationPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { state, setDraftEmail, signInWithOAuth } = useAuth();
  const isLoginIntent = searchParams.get('mode') === 'login';

  const [email, setEmail] = useState(state.email || '');
  const [touched, setTouched] = useState(() =>
    Boolean(state.email && !isValidEmail(state.email))
  );
  const [checkingEmail, setCheckingEmail] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(null);
  const [oauthError, setOauthError] = useState('');

  useEffect(() => {
    const trimmed = email.trim();
    if (!trimmed) {
      setTouched(false);
      return undefined;
    }
    if (isValidEmail(trimmed)) {
      return undefined;
    }
    const timer = setTimeout(() => setTouched(true), 450);
    return () => clearTimeout(timer);
  }, [email]);

  const emailError = touched && email.trim() ? validateEmail(email) : '';
  const canContinue = isValidEmail(email);

  const handleEmailChange = (e) => {
    const nextValue = e.target.value;
    setEmail(nextValue);
    setDraftEmail(nextValue);
  };

  const handleContinueWithEmail = async (e) => {
    e.preventDefault();
    setTouched(true);
    const validationError = validateEmail(email);
    if (validationError || checkingEmail) return;

    const trimmed = email.trim();
    setDraftEmail(trimmed);
    setOauthError('');
    setCheckingEmail(true);
    try {
      const exists = await authService.checkEmailExists(trimmed);
      const nextMode = exists ? 'login' : 'register';
      navigate(nextMode === 'login' ? '/auth/email?mode=login' : '/auth/email', {
        state: { email: trimmed, mode: nextMode },
      });
    } finally {
      setCheckingEmail(false);
    }
  };

  const handleOAuth = async (provider) => {
    setOauthError('');
    setOauthLoading(provider);
    try {
      const user = await signInWithOAuth(provider);
      navigate(
        user.onboardingComplete ? '/dashboard' : '/onboarding/profile',
        { replace: true }
      );
    } catch (err) {
      setOauthError(err.message || 'OAuth sign-in failed. Please try again.');
    } finally {
      setOauthLoading(null);
    }
  };

  return (
    <AuthLayout>
      <AuthCard
        showBrand
        onBack={() => navigate('/')}
        backLabel="Back"
        title={isLoginIntent ? 'Sign in to Creators.app' : 'Welcome to Creators.app'}
        subtitle={
          isLoginIntent
            ? 'Welcome back. Sign in below to continue.'
            : 'Please sign in or sign up below.'
        }
      >
        <form className="form-stack" onSubmit={handleContinueWithEmail} noValidate>
          {oauthError && <ErrorMessage message={oauthError} />}

          <InputField
            id="auth-email"
            name="email"
            type="email"
            label="Email"
            placeholder="you@email.com"
            autoComplete="email"
            value={email}
            onChange={handleEmailChange}
            onBlur={() => {
              if (email.trim().length > 0) setTouched(true);
            }}
            error={emailError}
            rightAction={
              <button
                type="button"
                className="btn-link btn-link--accent"
                onClick={() => navigate('/auth/phone')}
              >
                <Smartphone size={13} aria-hidden="true" />
                <span>Use Mobile Number</span>
              </button>
            }
          />

          <PrimaryButton
            type="submit"
            disabled={!canContinue || Boolean(oauthLoading) || checkingEmail}
            loading={checkingEmail}
          >
            Continue with Email
          </PrimaryButton>
        </form>

        <div className="auth-divider auth-divider--line" aria-hidden="true" />

        <div className="social-stack">
          <SocialLoginButton
            provider="google"
            loading={oauthLoading === 'google'}
            disabled={Boolean(oauthLoading && oauthLoading !== 'google')}
            onClick={() => handleOAuth('google')}
          />
          <SocialLoginButton
            provider="apple"
            loading={oauthLoading === 'apple'}
            disabled={Boolean(oauthLoading && oauthLoading !== 'apple')}
            onClick={() => handleOAuth('apple')}
          />
        </div>
      </AuthCard>
    </AuthLayout>
  );
}
