import { SecondaryButton } from '../common/SecondaryButton';

function GoogleIcon() {
  return (
    <svg
      className="social-btn__icon"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.09.73-2.49 1.16-4.22 1.16-3.24 0-5.98-2.19-6.96-5.13H1.04v3.14C3.05 21.14 7.21 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.04 14.02A7.22 7.22 0 0 1 4.66 12c0-.7.13-1.38.38-2.02V6.84H1.04A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.04 5.16l4-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.85c1.8 0 3.41.62 4.68 1.83l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.05 2.86 1.04 6.84l4 3.14c.98-2.94 3.72-5.13 6.96-5.13Z"
      />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg
      className="social-btn__icon"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M16.365 12.69c-.022-2.29 1.87-3.395 1.956-3.448-1.069-1.561-2.728-1.775-3.314-1.797-1.396-.142-2.748.836-3.46.836-.723 0-1.819-.82-2.999-.796-1.524.023-2.947.904-3.729 2.273-1.608 2.789-.41 6.898 1.138 9.152.768 1.104 1.668 2.337 2.847 2.292 1.153-.046 1.586-.736 2.978-.736 1.381 0 1.781.736 2.987.711 1.238-.022 2.018-1.11 2.761-2.221.887-1.281 1.246-2.539 1.264-2.605-.028-.012-2.405-.922-2.429-3.661ZM14.093 6.008c.624-.774 1.051-1.829.933-2.9-.904.04-2.028.618-2.675 1.374-.572.669-1.084 1.763-.952 2.801 1.015.078 2.059-.513 2.694-1.275Z" />
    </svg>
  );
}

export function SocialLoginButton({
  provider,
  loading = false,
  disabled = false,
  onClick,
}) {
  const isGoogle = provider === 'google';
  const label = isGoogle ? 'Sign in with Google' : 'Sign in with Apple';

  return (
    <SecondaryButton
      type="button"
      loading={loading}
      disabled={disabled}
      onClick={onClick}
    >
      {!loading && (isGoogle ? <GoogleIcon /> : <AppleIcon />)}
      <span>{label}</span>
    </SecondaryButton>
  );
}

