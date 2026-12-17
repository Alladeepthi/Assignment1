import { Link } from 'react-router-dom';
import { ArrowRight, Layers, Palette, ShieldCheck, Sparkles } from 'lucide-react';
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
    <div className="landing-page">
      <Header />

      <main>
        <section className="landing-hero">
          <div className="landing-hero__pill">
            <span className="landing-hero__pill-dot" aria-hidden="true" />
            <span>Creator Onboarding &amp; Publishing</span>
          </div>

          <h1 className="heading-hero landing-hero__title">
            Your creator website and digital home, ready in minutes.
          </h1>

          <p className="text-lead landing-hero__desc">
            Launch a clean personal website, showcase your work, and manage your
            audience from one minimal creator platform.
          </p>

          <div className="landing-hero__actions">
            <Link to={primaryCtaTarget}>
              <PrimaryButton type="button">
                {primaryCtaLabel} <ArrowRight size={16} />
              </PrimaryButton>
            </Link>
            <SecondaryButton type="button" onClick={handleLearnMore}>
              Learn More
            </SecondaryButton>
          </div>

          <div className="landing-media" aria-label="Platform preview">
            <div className="landing-media__frame">
              <div className="landing-media__topbar">
                <div className="landing-media__dots" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>
                <div className="landing-media__url">creators.app/studio</div>
                <Sparkles size={14} color="#6236FF" aria-hidden="true" />
              </div>

              <div className="landing-media__body">
                <div>
                  <span
                    style={{
                      display: 'inline-block',
                      fontSize: '12px',
                      fontWeight: 600,
                      color: '#6236FF',
                      marginBottom: '10px',
                    }}
                  >
                    CREATOR WEBSITE PREVIEW
                  </span>
                  <h2 className="heading-xl" style={{ marginBottom: '10px' }}>
                    Designed for independent creators
                  </h2>
                  <p className="text-subtitle">
                    Customize your accent palette, upload your portrait, and
                    publish your personal site without touching code.
                  </p>
                </div>

                <div className="landing-media__mock-card">
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      marginBottom: '16px',
                    }}
                  >
                    <div
                      style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: '9999px',
                        backgroundColor: 'rgba(98, 54, 255, 0.12)',
                        color: '#6236FF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 600,
                      }}
                    >
                      AM
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '14px' }}>
                        Alex Morgan
                      </div>
                      <div style={{ fontSize: '12px', color: '#777777' }}>
                        @alexmorgan
                      </div>
                    </div>
                  </div>
                  <div
                    style={{
                      height: '10px',
                      width: '82%',
                      borderRadius: '4px',
                      backgroundColor: '#F5F5F5',
                      marginBottom: '8px',
                    }}
                  />
                  <div
                    style={{
                      height: '10px',
                      width: '60%',
                      borderRadius: '4px',
                      backgroundColor: '#F5F5F5',
                      marginBottom: '16px',
                    }}
                  />
                  <div
                    style={{
                      height: '34px',
                      borderRadius: '8px',
                      backgroundColor: '#6236FF',
                      color: '#FFFFFF',
                      fontSize: '12px',
                      fontWeight: 500,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    Visit Creator Page
                  </div>
                </div>
              </div>
            </div>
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
                Switch layouts and theme colors live before launching straight
                to your creator dashboard.
              </p>
            </article>
          </div>
        </section>
      </main>
    </div>
  );
}

