import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { AuthLayout } from '../layouts/AuthLayout';
import { AuthCard } from '../components/authentication/AuthCard';
import { InputField } from '../components/common/InputField';
import { PrimaryButton } from '../components/common/PrimaryButton';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { useAuth } from '../hooks/useAuth';
import { validateEmail } from '../utils/validation';

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { state, requestPasswordReset } = useAuth();

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isValid },
  } = useForm({
    mode: 'onChange',
    defaultValues: {
      email: location.state?.email || state.resetEmail || state.email || '',
    },
  });

  const emailValue = watch('email');

  const onSubmit = async (data) => {
    setSubmitError('');
    setSubmitting(true);
    try {
      await requestPasswordReset(data.email.trim());
      navigate('/auth/check-inbox');
    } catch (err) {
      setSubmitError(err.message || 'Unable to send reset instructions.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <AuthCard
        onBack={() => navigate('/auth/email?mode=login')}
        backLabel="Back to Login"
        alignLeft
        title="Reset password"
        subtitle="Enter the email associated with your account and we'll send reset instructions."
      >
        <form className="form-stack" onSubmit={handleSubmit(onSubmit)} noValidate>
          {submitError && <ErrorMessage message={submitError} />}

          <InputField
            label="Email Address"
            type="email"
            placeholder="name@example.com"
            autoComplete="email"
            error={errors.email?.message}
            rightAction={
              emailValue ? (
                <button
                  type="button"
                  className="btn-link btn-link--muted"
                  onClick={() =>
                    setValue('email', '', {
                      shouldValidate: true,
                      shouldDirty: true,
                    })
                  }
                >
                  Edit email
                </button>
              ) : null
            }
            {...register('email', {
              validate: (val) => validateEmail(val) || true,
            })}
          />

          <PrimaryButton type="submit" disabled={!isValid} loading={submitting}>
            Reset Password
          </PrimaryButton>
        </form>
      </AuthCard>
    </AuthLayout>
  );
}

