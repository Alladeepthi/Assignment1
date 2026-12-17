import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { InputField } from '../common/InputField';
import { PrimaryButton } from '../common/PrimaryButton';
import { validateRequiredName, validateUsername } from '../../utils/validation';

export function ProfileForm({
  defaultValues,
  onDraftChange,
  onSubmit,
  isSubmitting = false,
  usernameError = '',
  onUsernameChange,
  disableContinue = false,
  submitVariant = 'accent',
}) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isValid },
  } = useForm({
    mode: 'onChange',
    defaultValues: {
      firstName: defaultValues?.firstName || '',
      lastName: defaultValues?.lastName || '',
      username: defaultValues?.username || '',
    },
  });

  const watchedValues = watch();

  useEffect(() => {
    onDraftChange?.({
      firstName: watchedValues.firstName || '',
      lastName: watchedValues.lastName || '',
      username: (watchedValues.username || '').replace(/^@/, ''),
    });
  }, [
    watchedValues.firstName,
    watchedValues.lastName,
    watchedValues.username,
    onDraftChange,
  ]);

  const handleFormSubmit = (data) => {
    onSubmit({
      firstName: data.firstName.trim(),
      lastName: data.lastName.trim(),
      username: data.username.trim().replace(/^@/, '').toLowerCase(),
    });
  };

  const usernameField = register('username', {
    validate: (val) => validateUsername(val) || true,
  });

  const combinedUsernameError = errors.username?.message || usernameError;

  return (
    <form className="form-stack" onSubmit={handleSubmit(handleFormSubmit)} noValidate>
      <div className="form-row-2">
        <InputField
          label="First Name"
          placeholder="Alex"
          autoComplete="given-name"
          error={errors.firstName?.message}
          {...register('firstName', {
            validate: (val) => validateRequiredName(val, 'First Name') || true,
          })}
        />

        <InputField
          label="Last Name"
          placeholder="Morgan"
          autoComplete="family-name"
          error={errors.lastName?.message}
          {...register('lastName', {
            validate: (val) => validateRequiredName(val, 'Last Name') || true,
          })}
        />
      </div>

      <InputField
        label="Username"
        prefix="@"
        placeholder="alexmorgan"
        autoComplete="username"
        error={combinedUsernameError}
        hint="This will be your public Creators.app URL."
        {...usernameField}
        onChange={(e) => {
          usernameField.onChange(e);
          onUsernameChange?.(e.target.value);
        }}
      />

      <PrimaryButton
        type="submit"
        variant={submitVariant}
        disabled={!isValid || disableContinue}
        loading={isSubmitting}
      >
        Continue
      </PrimaryButton>
    </form>
  );
}
