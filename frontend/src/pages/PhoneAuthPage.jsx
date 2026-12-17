import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthLayout } from '../layouts/AuthLayout';
import { AuthCard } from '../components/authentication/AuthCard';
import { PhoneInput } from '../components/authentication/PhoneInput';
import { PrimaryButton } from '../components/common/PrimaryButton';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { useAuth } from '../hooks/useAuth';
import { isValidPhone, validatePhone } from '../utils/validation';

export function PhoneAuthPage() {
  const navigate = useNavigate();
  const { state, setPhoneDraft, sendPhoneOtp } = useAuth();

  const [countryCode, setCountryCode] = useState(state.countryCode || '+1');
  const [phone, setPhone] = useState(state.phone || '');
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const phoneError = touched ? validatePhone(phone) : '';
  const canSend = isValidPhone(phone);

  const handlePhoneChange = (nextPhone) => {
    setPhone(nextPhone);
    setPhoneDraft({ countryCode, phone: nextPhone });
    if (!touched && nextPhone.trim().length > 0) {
      setTouched(true);
    }
  };

  const handleCountryChange = (nextCode) => {
    setCountryCode(nextCode);
    setPhoneDraft({ countryCode: nextCode, phone });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched(true);
    const err = validatePhone(phone);
    if (err) return;

    setSubmitError('');
    setSubmitting(true);
    try {
      await sendPhoneOtp({ countryCode, phone: phone.trim() });
      navigate('/auth/verify-otp');
    } catch (error) {
      setSubmitError(error.message || 'Unable to send verification code.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <AuthCard
        showBrand
        onBack={() => navigate('/auth')}
        backLabel="Back"
        title="Welcome to Creators.app"
        subtitle="Enter your mobile number to receive a 6-digit verification code."
      >
        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          {submitError && <ErrorMessage message={submitError} />}

          <PhoneInput
            countryCode={countryCode}
            onCountryCodeChange={handleCountryChange}
            phone={phone}
            onPhoneChange={handlePhoneChange}
            error={phoneError}
            rightAction={
              <button
                type="button"
                className="btn-link btn-link--accent"
                onClick={() => navigate('/auth')}
              >
                Use Email Instead
              </button>
            }
          />

          <PrimaryButton
            type="submit"
            disabled={!canSend}
            loading={submitting}
          >
            Send Code
          </PrimaryButton>
        </form>
      </AuthCard>
    </AuthLayout>
  );
}

