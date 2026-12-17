import { Link } from 'react-router-dom';
import { Layers, Palette, ShieldCheck } from 'lucide-react';
import { Header } from '../components/common/Header';
import { PrimaryButton } from '../components/common/PrimaryButton';
import { SecondaryButton } from '../components/common/SecondaryButton';
import { useAuth } from '../hooks/useAuth';

export function LandingPage() {
  const { state } = useAuth();
  const primaryCtaTarget = state.isAuthenticated
    ? state.onboardingComplete
      ? '/dashboard'
      : '/onboarding/profile'
    : '/auth';
  const primaryCtaLabel = state.isAuthenticated
    ? state.onboardingComplete
      ? 'Go to Dashboard'
      : 'Continue Setup'
    : 'Get Started';

  const handleLearnMore = () => {
    const el = document.getElementById('learn-more');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="landing-page landing-page--lofi">
      <Header />

      <main>
        <section className="landing-hero landing-hero--lofi">
          <p className="landing-lofi-eyebrow">PLACEHOLDER EYEBROW TEXT</p>

          <h1 className="landing-lofi-title">
            Lo-Fi Dummy Headline Goes
            <br />
            Here
          </h1>

          <p className="landing-lofi-desc">
            Placeholder supporting copy for the dummy landing page. This text
            stands in for real messaging until content is finalized.
          </p>

          <div className="landing-lofi-actions">
            <Link to={primaryCtaTarget}>
              <PrimaryButton type="button" className="btn--lofi-primary">
                {primaryCtaLabel}
              </PrimaryButton>
            </Link>
            <SecondaryButton
              type="button"
              className="btn--lofi-secondary"
              onClick={handleLearnMore}
            >
              Learn More
            </SecondaryButton>
          </div>

          <div
            className="landing-lofi-media"
            role="img"
            aria-label="Image placeholder"
          >
            <span>IMAGE PLACEHOLDER</span>
          </div>
        </section>

        <section id="learn-more" className="landing-learn-section">
          <div className="landing-learn-section__inner">
            <article className="feature-card">
              <div className="feature-card__icon">
                <ShieldCheck size={18} />
              </div>
              <h3 className="feature-card__title">Flexible Sign In</h3>
              <p className="feature-card__desc">
                Authenticate with email, mobile OTP verification, Google, or
                Apple in seconds.
              </p>
            </article>

            <article className="feature-card">
              <div className="feature-card__icon">
                <Palette size={18} />
              </div>
              <h3 className="feature-card__title">Tailored Identity</h3>
              <p className="feature-card__desc">
                Upload and circularly crop your portrait, claim your handle, and
                set your brand colors.
              </p>
            </article>

            <article className="feature-card">
              <div className="feature-card__icon">
                <Layers size={18} />
              </div>
              <h3 className="feature-card__title">Instant Site Preview</h3>
              <p className="feature-card__desc">
                Switch fonts and accent colors live before launching straight to
                your creator dashboard.
              </p>
            </article>
          </div>
        </section>
      </main>
    </div>
  );
}
