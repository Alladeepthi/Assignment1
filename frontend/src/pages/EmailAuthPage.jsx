import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { AuthLayout } from '../layouts/AuthLayout';
import { AuthCard } from '../components/authentication/AuthCard';
import { InputField } from '../components/common/InputField';
import { PasswordInput } from '../components/common/PasswordInput';
import { PrimaryButton } from '../components/common/PrimaryButton';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { useAuth } from '../hooks/useAuth';
import { authService } from '../services/authService';
import { validateEmail, validatePassword } from '../utils/validation';

export function EmailAuthPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { state, setDraftEmail, registerWithEmail, loginWithEmail, signInWithOAuth } =
    useAuth();

  const presetEmail = location.state?.email?.trim() || '';
  const initialEmail = presetEmail || state.email || '';
  const hasPresetEmail = Boolean(presetEmail);
  const queryMode = searchParams.get('mode');
  const stateMode = location.state?.mode;
  const [mode, setMode] = useState(() => {
    if (queryMode === 'login' || stateMode === 'login') return 'login';
    return 'register';
  });

  const [submitError, setSubmitError] = useState('');
  const [errorAction, setErrorAction] = useState(null);
  const [passwordServerError, setPasswordServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isLogin = mode === 'login';

  const {
    register,
    handleSubmit,
    watch,
    clearErrors,
    trigger,
    formState: { errors, isValid },
  } = useForm({
    mode: 'onChange',
    defaultValues: {
      email: initialEmail,
      password: '',
    },
  });

  const watchedEmail = watch('email');
  const watchedPassword = watch('password');

  useEffect(() => {
    if (!queryMode && !stateMode && presetEmail) {
      let active = true;
      authService.checkEmailExists(presetEmail).then((exists) => {
        if (active && exists) setMode('login');
      });
      return () => {
        active = false;
      };
    }
    return undefined;
  }, [queryMode, stateMode, presetEmail]);

  useEffect(() => {
    setDraftEmail(watchedEmail || '');
  }, [watchedEmail, setDraftEmail]);

  useEffect(() => {
    if (passwordServerError) {
      setPasswordServerError('');
    }
    if (submitError) {
      setSubmitError('');
      setErrorAction(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watchedPassword, watchedEmail]);

  useEffect(() => {
    clearErrors('password');
    if (watchedPassword) {
      trigger('password');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  const toggleMode = () => {
    setSubmitError('');
    setErrorAction(null);
    setPasswordServerError('');
    clearErrors();
    setMode((prev) => (prev === 'login' ? 'register' : 'login'));
  };

  const handleEditEmail = () => {
    setDraftEmail((watchedEmail || initialEmail).trim());
    navigate('/auth');
  };

  const handleErrorAction = async () => {
    if (!errorAction) return;
    if (errorAction.type === 'switch-register') {
      setSubmitError('');
      setErrorAction(null);
      setPasswordServerError('');
      clearErrors();
      setMode('register');
      return;
    }
    if (errorAction.type === 'switch-login') {
      setSubmitError('');
      setErrorAction(null);
      setPasswordServerError('');
      clearErrors();
      setMode('login');
      return;
    }
    if (errorAction.type === 'phone') {
      navigate('/auth/phone');
      return;
    }
    if (
      errorAction.type === 'oauth-google' ||
      errorAction.type === 'oauth-apple'
    ) {
      const provider = errorAction.type === 'oauth-google' ? 'google' : 'apple';
      setSubmitting(true);
      try {
        const user = await signInWithOAuth(provider);
        navigate(
          user.onboardingComplete ? '/dashboard' : '/onboarding/profile',
          { replace: true }
        );
      } catch (err) {
        setSubmitError(err.message || 'OAuth sign-in failed. Please try again.');
      } finally {
        setSubmitting(false);
      }
    }
  };

  const onSubmit = async (data) => {
    const resolvedEmail = (hasPresetEmail ? presetEmail : data.email || '').trim();
    setSubmitError('');
    setErrorAction(null);
    setPasswordServerError('');
    setSubmitting(true);
    try {
      if (isLogin) {
        const user = await loginWithEmail({
          email: resolvedEmail,
          password: data.password,
        });
        navigate(
          user.onboardingComplete ? '/dashboard' : '/onboarding/profile',
          { replace: true }
        );
      } else {
        await registerWithEmail({
          email: resolvedEmail,
          password: data.password,
        });
        navigate('/onboarding/profile', { replace: true });
      }
    } catch (err) {
      const message = err.message || 'Authentication failed. Please try again.';
      if (isLogin && err.status === 401 && /incorrect password/i.test(message)) {
        setPasswordServerError('Incorrect password. Please try again.');
      } else {
        setSubmitError(message);
        if (isLogin && err.status === 404) {
          setErrorAction({
            type: 'switch-register',
            label: 'Create an account with this email',
          });
        } else if (/google/i.test(message)) {
          setErrorAction({
            type: 'oauth-google',
            label: 'Continue with Google',
          });
        } else if (/apple/i.test(message)) {
          setErrorAction({
            type: 'oauth-apple',
            label: 'Continue with Apple',
          });
        } else if (/mobile otp/i.test(message)) {
          setErrorAction({
            type: 'phone',
            label: 'Use Mobile Number',
          });
        } else if (!isLogin && err.status === 409) {
          setErrorAction({
            type: 'switch-login',
            label: 'Sign In instead',
          });
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const passwordFieldError = errors.password?.message || passwordServerError;

  return (
    <AuthLayout>
      <AuthCard onBack={handleEditEmail} backLabel="Back" alignLeft>
        {hasPresetEmail && (
          <div className="email-summary-pill">
            <span className="email-summary-pill__text">
              {watchedEmail || initialEmail}
            </span>
            <button
              type="button"
              className="email-summary-pill__edit"
              onClick={handleEditEmail}
            >
              Edit
            </button>
          </div>
        )}

        <header className="auth-card__header auth-card__header--left">
          <h1 className="auth-card__title">
            {isLogin ? 'Enter your password' : 'Create a password'}
          </h1>
          <p className="auth-card__subtitle">
            {isLogin
              ? 'Welcome back. Enter your password to continue.'
              : "You're creating a new Creators.app account."}
          </p>
        </header>

        <form className="form-stack" onSubmit={handleSubmit(onSubmit)} noValidate>
          {submitError && (
            <div>
              <ErrorMessage message={submitError} />
              {errorAction && (
                <div style={{ marginTop: '8px' }}>
                  <button
                    type="button"
                    className="btn-link btn-link--accent"
                    onClick={handleErrorAction}
                  >
                    {errorAction.label}
                  </button>
                </div>
              )}
            </div>
          )}

          {!hasPresetEmail && (
            <InputField
              label="Email Address"
              type="email"
              placeholder="name@example.com"
              autoComplete="email"
              error={errors.email?.message}
              {...register('email', {
                validate: (val) => validateEmail(val) || true,
              })}
            />
          )}

          <PasswordInput
            label="Password"
            placeholder={isLogin ? 'Enter your password' : 'Create a password'}
            autoComplete={isLogin ? 'current-password' : 'new-password'}
            error={passwordFieldError}
            hint={
              !isLogin
                ? 'Use at least 8 characters with uppercase, lowercase, and a number.'
                : undefined
            }
            {...register('password', {
              validate: (val) =>
                validatePassword(val, { isSignup: !isLogin }) || true,
            })}
          />

          {isLogin && (
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '-6px' }}>
              <button
                type="button"
                className="btn-link btn-link--muted"
                onClick={() =>
                  navigate('/auth/forgot-password', {
                    state: { email: watchedEmail || initialEmail },
                  })
                }
              >
                Forgot password?
              </button>
            </div>
          )}

          <PrimaryButton type="submit" disabled={!isValid} loading={submitting}>
            {isLogin ? 'Sign In' : 'Create Account'}
          </PrimaryButton>
        </form>

        <div className="otp-resend-row" style={{ marginTop: '20px' }}>
          <span>
            {isLogin
              ? "Don't have an account?"
              : 'Already have an account?'}
          </span>
          <button
            type="button"
            className="btn-link btn-link--accent"
            onClick={toggleMode}
          >
            {isLogin ? 'Create Account' : 'Sign In'}
          </button>
        </div>

        <div className="otp-resend-row" style={{ marginTop: '10px' }}>
          <button
            type="button"
            className="btn-link btn-link--muted"
            onClick={() => navigate('/auth')}
          >
            Other sign-in options (Google, Apple, Phone)
          </button>
        </div>
      </AuthCard>
    </AuthLayout>
  );
}
