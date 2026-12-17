export function BookingRuleDropdown({ id, label, value, options, onChange }) {
  return (
    <div className="rule-row">
      <label htmlFor={id} className="rule-row__label">
        {label}
      </label>
      <select
        id={id}
        className="rule-row__select"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
