import { forwardRef } from 'react';
import { AlertCircle } from 'lucide-react';

export const InputField = forwardRef(function InputField(
  {
    id,
    label,
    rightAction,
    prefix,
    error,
    hint,
    className = '',
    ...inputProps
  },
  ref
) {
  const inputId = id || inputProps.name;
  const classes = [
    'field__input',
    error ? 'field__input--error' : '',
    prefix ? 'field__input--with-prefix' : '',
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
        {prefix && <span className="field__prefix">{prefix}</span>}
        <input
          id={inputId}
          ref={ref}
          className={classes}
          aria-invalid={Boolean(error)}
          {...inputProps}
        />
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

