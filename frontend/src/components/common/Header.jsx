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

export function Header({ minimal = false }) {
  const navigate = useNavigate();
  const { state, logout } = useAuth();

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <BrandLogo to="/" />

        {!minimal && (
          <nav className="site-header__nav" aria-label="Primary Navigation">
            {state.isAuthenticated ? (
              <>
                <button
                  type="button"
                  className="header-link-btn"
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
                  className="header-cta-btn"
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
                  className="header-link-btn"
                >
                  Sign In
                </Link>
                <Link to="/auth" className="header-cta-btn">
                  Get Started
                </Link>
              </>
            )}
          </nav>
        )}
      </div>
    </header>
  );
}

