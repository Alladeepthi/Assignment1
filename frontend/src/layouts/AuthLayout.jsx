export function AuthLayout({ children, showHeader = true }) {
  return (
    <div className="auth-page auth-page--with-backdrop">
      <div className="auth-backdrop" aria-hidden="true">
        {showHeader && (
          <div className="auth-backdrop__header">
            <span className="header-lofi-logo" />
            <div className="auth-backdrop__nav">
              <span>Nav 1</span>
              <span>Nav 2</span>
              <span>Nav 3</span>
              <span>Nav 4</span>
            </div>
            <div className="auth-backdrop__actions">
              <span>Sign In</span>
              <span className="auth-backdrop__cta">Join as a Creator</span>
            </div>
          </div>
        )}
        <div className="auth-backdrop__hero">
          <div className="auth-backdrop__eyebrow">PLACEHOLDER EYEBROW TEXT</div>
          <div className="auth-backdrop__headline">
            Lo-Fi Dummy Headline Goes Here
          </div>
          <div className="auth-backdrop__copy">
            Placeholder supporting copy for the dummy landing page.
          </div>
          <div className="auth-backdrop__media" />
        </div>
      </div>

      <main className="auth-page__main">{children}</main>
    </div>
  );
}
