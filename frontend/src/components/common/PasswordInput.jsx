import { forwardRef, useState } from 'react';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';

export const PasswordInput = forwardRef(function PasswordInput(
  {
    id,
    label = 'Password',
    rightAction,
    error,
    hint,
    className = '',
    ...inputProps
  },
  ref
) {
  const [visible, setVisible] = useState(false);
  const inputId = id || inputProps.name || 'password';

  const classes = [
    'field__input',
    'field__input--with-action',
    error ? 'field__input--error' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="field">
      {(label || rightAction) && (
        <div className="field__label-row">
          {label && (
            <label htmlFor={inputId} className="field__label">
              {label}
            </label>
          )}
          {rightAction}
        </div>
      )}

      <div className="field__input-wrap">
        <input
          id={inputId}
          ref={ref}
          type={visible ? 'text' : 'password'}
          className={classes}
          aria-invalid={Boolean(error)}
          {...inputProps}
        />
        <button
          type="button"
          className="field__action-btn"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          tabIndex={0}
        >
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>

      {error && (
        <span className="field__error" role="alert">
          <AlertCircle size={13} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>{error}</span>
        </span>
      )}
      {!error && hint && <span className="field__hint">{hint}</span>}
    </div>
  );
});

