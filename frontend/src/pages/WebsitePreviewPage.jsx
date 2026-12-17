import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { BrandLogo } from '../components/common/Header';
import { PrimaryButton } from '../components/common/PrimaryButton';
import { SecondaryButton } from '../components/common/SecondaryButton';
import { WebsitePreview } from '../components/website/WebsitePreview';
import { CustomizationPanel } from '../components/website/CustomizationPanel';
import { useAuth } from '../hooks/useAuth';

export function WebsitePreviewPage() {
  const navigate = useNavigate();
  const { state, updateWebsiteSettings, completeOnboarding } = useAuth();
  const [completing, setCompleting] = useState(false);

  const handleFinish = async () => {
    if (completing) return;
    setCompleting(true);
    try {
      await completeOnboarding();
      navigate('/dashboard', { replace: true });
    } finally {
      setCompleting(false);
    }
  };

  return (
    <div className="builder-shell builder-shell--clean">
      <header className="builder-topbar">
        <BrandLogo to="/" />
        <Link to="/onboarding/profile" className="btn-link btn-link--muted">
          <ArrowLeft size={15} />
          <span>Edit profile</span>
        </Link>
      </header>

      <main className="builder-main">
        <header className="builder-page-header">
          <h1 className="builder-page-header__title">Here&apos;s your website</h1>
          <p className="builder-page-header__subtitle">
            Preview and customize the look — you can always change this later.
          </p>
        </header>

        <div className="builder-stage">
          <div className="builder-stage__left">
            <WebsitePreview profile={state.profile} website={state.website} />

            <div className="builder-stage__actions">
              <PrimaryButton
                type="button"
                variant="accent"
                className="btn--auto"
                loading={completing}
                onClick={handleFinish}
              >
                Complete Building the Website
              </PrimaryButton>
              <SecondaryButton
                type="button"
                variant="secondary"
                className="btn--auto"
                disabled={completing}
                onClick={handleFinish}
              >
                Skip to Dashboard
              </SecondaryButton>
            </div>
          </div>

          <CustomizationPanel
            website={state.website}
            onChangeWebsite={updateWebsiteSettings}
          />
        </div>
      </main>
    </div>
  );
}
