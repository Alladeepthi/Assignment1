import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthLayout } from '../layouts/AuthLayout';
import { AuthCard } from '../components/authentication/AuthCard';
import { ProfileAvatar } from '../components/onboarding/ProfileAvatar';
import { ProfileForm } from '../components/onboarding/ProfileForm';
import { UploadFailedModal } from '../components/onboarding/UploadFailedModal';
import { useAuth } from '../hooks/useAuth';
import { authService } from '../services/authService';
import { RESERVED_DEMO_USERNAMES, validateUsername } from '../utils/validation';

export function ProfileCompletionPage() {
  const navigate = useNavigate();
  const avatarRef = useRef(null);
  const { state, updateProfileDraft, setPendingCropImage, saveProfile } =
    useAuth();

  const [avatarError, setAvatarError] = useState('');
  const [uploadFailedOpen, setUploadFailedOpen] = useState(false);
  const [usernameError, setUsernameError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const checkUsernameAvailability = async (rawUsername) => {
    const normalized = String(rawUsername || '')
      .trim()
      .replace(/^@/, '')
      .toLowerCase();

    if (!normalized || validateUsername(normalized)) {
      return true;
    }

    if (state.token && !state.token.startsWith('mock_')) {
      try {
        const res = await authService.checkUsernameAvailable(
          normalized,
          state.token
        );
        if (!res.available) {
          setUsernameError(res.message || 'Username is already taken.');
          return false;
        }
        setUsernameError('');
        return true;
      } catch {
        // Fall through to local reserved check if check endpoint is unreachable
      }
    }

    if (RESERVED_DEMO_USERNAMES.has(normalized)) {
      setUsernameError('Username is already taken.');
      return false;
    }

    setUsernameError('');
    return true;
  };

  useEffect(() => {
    const currentUsername = state.profile.username;
    if (!currentUsername || validateUsername(currentUsername)) {
      return undefined;
    }

    const timer = setTimeout(() => {
      checkUsernameAvailability(currentUsername);
    }, 350);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.profile.username]);

  const handleFileSelected = (dataUrl, fileName = '') => {
    setAvatarError('');
    setPendingCropImage(dataUrl);
    navigate('/onboarding/crop-photo', { state: { fileName } });
  };

  const handleProfileSubmit = async (profileValues) => {
    if (!state.profile.avatarUrl) {
      setAvatarError('No profile picture uploaded. Please upload a photo.');
      return;
    }

    setSubmitting(true);
    try {
      const available = await checkUsernameAvailability(profileValues.username);
      if (!available) {
        return;
      }

      await saveProfile(profileValues);
      navigate('/onboarding/website-preview');
    } catch (err) {
      const message = err.message || 'Username is already taken.';
      if (err.status === 409 || /username/i.test(message)) {
        setUsernameError(message);
      } else {
        setUsernameError(message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <AuthCard
        wide
        title="Complete your profile"
        subtitle="This is how fans will see you."
      >
        <ProfileAvatar
          ref={avatarRef}
          avatarUrl={state.profile.avatarUrl}
          error={avatarError}
          onValidationError={(msg) => setAvatarError(msg)}
          onUploadFailed={() => setUploadFailedOpen(true)}
          onFileSelected={handleFileSelected}
        />

        <ProfileForm
          defaultValues={state.profile}
          onDraftChange={updateProfileDraft}
          onSubmit={handleProfileSubmit}
          isSubmitting={submitting}
          usernameError={usernameError}
          onUsernameChange={() => {
            if (usernameError) setUsernameError('');
          }}
          disableContinue={Boolean(avatarError) || Boolean(usernameError)}
          submitVariant={state.profile.avatarUrl ? 'accent' : 'primary'}
        />
      </AuthCard>

      <UploadFailedModal
        isOpen={uploadFailedOpen}
        message="Unable to read or process your image. Please try another file."
        onCancel={() => setUploadFailedOpen(false)}
        onTryAgain={() => {
          setUploadFailedOpen(false);
          avatarRef.current?.openPicker();
        }}
      />
    </AuthLayout>
  );
}
