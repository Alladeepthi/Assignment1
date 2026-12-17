import { Check } from 'lucide-react';

export function BookingSetupCard({
  stepNumber,
  title,
  description,
  badge,
  badgeVariant = 'neutral',
  completed = false,
  summaryText = '',
  ctaLabel,
  ctaVariant = 'primary',
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
}) {
  return (
    <article
      className={`setup-step-card ${
        completed ? 'setup-step-card--completed' : ''
      }`.trim()}
    >
      <div className="setup-step-card__top">
        <div className="setup-step-card__header">
          <span
            className={`setup-step-card__num ${
              completed ? 'setup-step-card__num--done' : ''
            }`.trim()}
            aria-hidden="true"
          >
            {completed ? <Check size={14} strokeWidth={2.5} /> : stepNumber}
          </span>

          {badge && (
            <span
              className={`setup-badge setup-badge--${badgeVariant}`.trim()}
            >
              {badge}
            </span>
          )}
        </div>

        <h3 className="setup-step-card__title">{title}</h3>
        <p className="setup-step-card__desc">{description}</p>

        {summaryText && (
          <div className="setup-step-card__summary">{summaryText}</div>
        )}
      </div>

      <div className="setup-step-card__footer">
        <button
          type="button"
          className={`btn btn--auto ${
            ctaVariant === 'primary' ? 'btn--primary' : 'btn--secondary'
          }`.trim()}
          style={{ height: '38px', fontSize: '13px', padding: '0 16px' }}
          onClick={onAction}
        >
          {ctaLabel}
        </button>

        {secondaryActionLabel && onSecondaryAction && (
          <button
            type="button"
            className="btn-link btn-link--muted"
            onClick={onSecondaryAction}
          >
            {secondaryActionLabel}
          </button>
        )}
      </div>
    </article>
  );
}
