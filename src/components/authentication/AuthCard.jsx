import { ArrowLeft } from 'lucide-react';

export function AuthCard({
  title,
  subtitle,
  onBack,
  backLabel = 'Back',
  showBrand = false,
  alignLeft = false,
  wide = false,
  children,
}) {
  return (
    <section
      className={`auth-card ${wide ? 'auth-card--wide' : ''}`.trim()}
      aria-label={title || 'Authentication'}
    >
      {onBack && (
        <button
          type="button"
          className="auth-card__back"
          onClick={onBack}
          aria-label={backLabel || 'Back'}
        >
          <ArrowLeft size={15} />
          {backLabel && <span>{backLabel}</span>}
        </button>
      )}

      {showBrand && (
        <div className="auth-card__brand" aria-hidden="true">
          <span className="auth-card__emblem" />
        </div>
      )}

      {(title || subtitle) && (
        <header
          className={`auth-card__header ${
            alignLeft ? 'auth-card__header--left' : ''
          }`.trim()}
        >
          {title && <h1 className="auth-card__title">{title}</h1>}
          {subtitle && <p className="auth-card__subtitle">{subtitle}</p>}
        </header>
      )}

      {children}
    </section>
  );
}

