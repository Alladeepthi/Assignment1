import { useRef } from 'react';

export function OTPInput({
  value = '',
  onChange,
  length = 6,
  hasError = false,
  disabled = false,
}) {
  const inputsRef = useRef([]);
  const digits = Array.from({ length }, (_, idx) => value[idx] || '');

  const focusIndex = (index) => {
    const target = inputsRef.current[index];
    if (target) {
      target.focus();
      target.select();
    }
  };

  const updateDigit = (index, char) => {
    const next = [...digits];
    next[index] = char;
    onChange(next.join(''));
  };

  const handleChange = (index, e) => {
    const raw = e.target.value.replace(/\D/g, '');
    if (!raw) {
      updateDigit(index, '');
      return;
    }

    if (raw.length > 1) {
      const next = [...digits];
      for (let i = 0; i < raw.length && index + i < length; i += 1) {
        next[index + i] = raw[i];
      }
      onChange(next.join(''));
      focusIndex(Math.min(index + raw.length, length - 1));
      return;
    }

    updateDigit(index, raw);
    if (index < length - 1) {
      focusIndex(index + 1);
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      if (digits[index]) {
        e.preventDefault();
        updateDigit(index, '');
      } else if (index > 0) {
        e.preventDefault();
        updateDigit(index - 1, '');
        focusIndex(index - 1);
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      focusIndex(index - 1);
    } else if (e.key === 'ArrowRight' && index < length - 1) {
      e.preventDefault();
      focusIndex(index + 1);
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData('text')
      .replace(/\D/g, '')
      .slice(0, length);

    if (!pasted) return;
    const next = Array.from({ length }, (_, i) => pasted[i] || '');
    onChange(next.join(''));
    focusIndex(Math.min(pasted.length, length - 1));
  };

  return (
    <div className="otp-grid" role="group" aria-label="6-digit verification code">
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(el) => {
            inputsRef.current[index] = el;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          maxLength={1}
          disabled={disabled}
          value={digit}
          onChange={(e) => handleChange(index, e)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          onPaste={handlePaste}
          aria-label={`Digit ${index + 1}`}
          className={[
            'otp-cell',
            digit ? 'otp-cell--filled' : '',
            hasError ? 'otp-cell--error' : '',
          ]
            .filter(Boolean)
            .join(' ')}
        />
      ))}
    </div>
  );
}

