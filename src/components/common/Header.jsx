import { Link, useNavigate } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export function BrandLogo({ to = '/' }) {
  return (
    <Link to={to} className="brand-logo" aria-label="Creators.app Home">
      <span className="brand-logo__mark" aria-hidden="true">
        <Sparkles size={15} strokeWidth={2.2} />
      </span>
      <span>Creators.app</span>
    </Link>
  );
}

const LOFI_NAV_ITEMS = ['Nav 1', 'Nav 2', 'Nav 3', 'Nav 4'];

export function Header({ minimal = false }) {
  const navigate = useNavigate();
  const { state, logout } = useAuth();

  const handleNavClick = () => {
    const el = document.getElementById('learn-more');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="site-header site-header--lofi">
      <div className="site-header__inner site-header__inner--lofi">
        <Link
          to="/"
          className="header-lofi-logo"
          aria-label="Creators.app Home"
          title="Creators.app"
        >
          <span className="sr-only">Creators.app</span>
        </Link>

        {!minimal && (
          <>
            <nav className="site-header__center-nav" aria-label="Page sections">
              {LOFI_NAV_ITEMS.map((label) => (
                <button
                  key={label}
                  type="button"
                  className="header-lofi-nav-link"
                  onClick={handleNavClick}
                >
                  {label}
                </button>
              ))}
            </nav>

            <nav className="site-header__nav" aria-label="Primary Navigation">
              {state.isAuthenticated ? (
                <>
                  <button
                    type="button"
                    className="header-link-btn header-link-btn--lofi"
                    onClick={() =>
                      navigate(
                        state.onboardingComplete
                          ? '/dashboard'
                          : '/onboarding/profile'
                      )
                    }
                  >
                    {state.onboardingComplete ? 'Dashboard' : 'Continue Setup'}
                  </button>
                  <button
                    type="button"
                    className="header-cta-btn header-cta-btn--lofi"
                    onClick={() => {
                      logout();
                      navigate('/');
                    }}
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/auth?mode=login"
                    className="header-link-btn header-link-btn--lofi"
                  >
                    Sign In
                  </Link>
                  <Link to="/auth" className="header-cta-btn header-cta-btn--lofi">
                    Join as a Creator
                  </Link>
                </>
              )}
            </nav>
          </>
        )}
      </div>
    </header>
  );
}
