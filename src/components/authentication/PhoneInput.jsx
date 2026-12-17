export const COUNTRY_CODES = [
  { code: '+1', label: 'US +1' },
  { code: '+44', label: 'UK +44' },
  { code: '+91', label: 'IN +91' },
  { code: '+61', label: 'AU +61' },
  { code: '+49', label: 'DE +49' },
  { code: '+33', label: 'FR +33' },
  { code: '+81', label: 'JP +81' },
  { code: '+65', label: 'SG +65' },
  { code: '+971', label: 'AE +971' },
];

export function PhoneInput({
  countryCode,
  onCountryCodeChange,
  phone,
  onPhoneChange,
  rightAction,
  error,
}) {
  return (
    <div className="field">
      <div className="field__label-row">
        <label htmlFor="phone-number" className="field__label">
          Mobile Number
        </label>
        {rightAction}
      </div>

      <div className="phone-input-group">
        <select
          aria-label="Country code"
          className="phone-country-select"
          value={countryCode}
          onChange={(e) => onCountryCodeChange(e.target.value)}
        >
          {COUNTRY_CODES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.label}
            </option>
          ))}
        </select>

        <input
          id="phone-number"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          placeholder="(555) 012-3456"
          className={`field__input ${error ? 'field__input--error' : ''}`.trim()}
          value={phone}
          onChange={(e) => onPhoneChange(e.target.value)}
          aria-invalid={Boolean(error)}
        />
      </div>

      {error && <span className="field__error">{error}</span>}
    </div>
  );
}

