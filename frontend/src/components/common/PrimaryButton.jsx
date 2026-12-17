import { LoadingIndicator } from './LoadingIndicator';

export function PrimaryButton({
  children,
  type = 'button',
  variant = 'primary',
  disabled = false,
  loading = false,
  className = '',
  onClick,
  ...rest
}) {
  const variantClass = variant === 'accent' ? 'btn--accent' : 'btn--primary';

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

