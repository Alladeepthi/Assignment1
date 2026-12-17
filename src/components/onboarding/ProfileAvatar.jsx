import { forwardRef, useImperativeHandle, useRef } from 'react';
import { AlertCircle, Camera, User } from 'lucide-react';
import { validateProfileImageFile } from '../../utils/validation';

export const ProfileAvatar = forwardRef(function ProfileAvatar(
  { avatarUrl, onFileSelected, onValidationError, onUploadFailed, error },
  ref
) {
  const inputRef = useRef(null);

  useImperativeHandle(ref, () => ({
    openPicker: () => inputRef.current?.click(),
  }));

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const validationError = validateProfileImageFile(file);
    if (validationError) {
      onValidationError?.(validationError);
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => {
      onUploadFailed?.();
    };
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onValidationError?.('');
        onFileSelected?.(reader.result, file.name);
      } else {
        onUploadFailed?.();
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="avatar-uploader">
      <button
        type="button"
        className={[
          'avatar-circle',
          avatarUrl ? 'avatar-circle--has-image' : '',
          error ? 'avatar-circle--error' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        onClick={() => inputRef.current?.click()}
        aria-label={avatarUrl ? 'Change profile photo' : 'Upload profile photo'}
        aria-invalid={Boolean(error)}
      >
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt="Creator profile avatar"
            className="avatar-circle__img"
          />
        ) : (
          <User
            size={30}
            className="avatar-circle__placeholder"
            strokeWidth={1.6}
          />
        )}
        <span className="avatar-circle__badge" aria-hidden="true">
          <Camera size={14} />
        </span>
      </button>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={handleFileChange}
      />

      <button
        type="button"
        className="btn-link btn-link--accent"
        onClick={() => inputRef.current?.click()}
      >
        {avatarUrl ? 'Replace Photo' : 'Upload photo'}
      </button>

      {error && (
        <span className="field__error" role="alert">
          <AlertCircle size={13} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>{error}</span>
        </span>
      )}
    </div>
  );
});
