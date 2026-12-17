import { LoadingIndicator } from './LoadingIndicator';

export function SecondaryButton({
  children,
  type = 'button',
  variant = 'secondary',
  disabled = false,
  loading = false,
  className = '',
  onClick,
  ...rest
}) {
  const variantClass = variant === 'ghost' ? 'btn--ghost' : 'btn--secondary';

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`btn ${variantClass} ${className}`.trim()}
      {...rest}
    >
      {loading && <LoadingIndicator />}
      <span>{children}</span>
    </button>
  );
}

