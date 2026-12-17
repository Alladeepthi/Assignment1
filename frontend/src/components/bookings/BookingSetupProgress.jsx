import { BookingSetupCard } from './BookingSetupCard';

function buildHoursSummary(settings) {
  if (!settings) return '';
  const types = [];
  if (settings.callTypes?.video) types.push('Video');
  if (settings.callTypes?.voice) types.push('Voice');

  const prices = Object.entries(settings.prices || {})
    .filter(([key]) => {
      const [type, dur] = key.split('_');
      return (
        settings.callTypes?.[type] &&
        (settings.durations || []).includes(Number(dur))
      );
    })
    .map(([, val]) => Number(val))
    .filter((v) => v > 0);

  const minPrice = prices.length ? Math.min(...prices) : null;
  const daysCount = settings.availability?.days?.length || 0;

  return [
    types.join(' & '),
    minPrice ? `From ₹${minPrice.toLocaleString('en-IN')}` : '',
    daysCount ? `${daysCount} days/wk` : '',
  ]
    .filter(Boolean)
    .join(' · ');
}

export function BookingSetupProgress({
  bookingState,
  completedStepsCount,
  onConfigureHours,
  onPreviewBookingPage,
  onConfigureAi,
}) {
  const { hoursConfigured, aiConfigured, aiSkipped, settings, aiBrandCalls } =
    bookingState;

  const progressPercent = Math.round((completedStepsCount / 2) * 100);

  let aiBadge = 'Optional';
  let aiBadgeVariant = 'accent';
  if (aiConfigured) {
    aiBadge = 'Configured';
    aiBadgeVariant = 'success';
  } else if (aiSkipped) {
    aiBadge = 'Skipped';
    aiBadgeVariant = 'neutral';
  }

  return (
    <section className="setup-progress-card" aria-label="Booking setup checklist">
      <div className="setup-progress-card__header">
        <div className="setup-progress-card__eyebrow">
          GET STARTED · 2 STEPS + 2 OPTIONAL
        </div>

        <div className="setup-progress-indicator">
          <span className="setup-progress-indicator__text">
            {completedStepsCount} of 2 done
          </span>
          <div className="setup-progress-bar" aria-hidden="true">
            <div
              className="setup-progress-bar__fill"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      <div className="setup-steps-grid">
        <BookingSetupCard
          stepNumber={1}
          title="Set your hours & prices"
          description="Pick when people can book you and what each call costs — all on one page."
          badge={hoursConfigured ? 'Completed' : undefined}
          badgeVariant={hoursConfigured ? 'success' : 'neutral'}
          completed={hoursConfigured}
          summaryText={hoursConfigured ? buildHoursSummary(settings) : ''}
          ctaLabel={hoursConfigured ? 'Edit hours & prices' : 'Set hours & prices'}
          ctaVariant={hoursConfigured ? 'secondary' : 'primary'}
          onAction={onConfigureHours}
          secondaryActionLabel={
            hoursConfigured ? 'Preview booking page' : undefined
          }
          onSecondaryAction={hoursConfigured ? onPreviewBookingPage : undefined}
        />

        <BookingSetupCard
          stepNumber={2}
          title="Let AI take brand calls"
          description="Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary."
          badge={aiBadge}
          badgeVariant={aiBadgeVariant}
          completed={aiConfigured}
          summaryText={
            aiConfigured && aiBrandCalls?.enabled
              ? 'AI intake preferences saved (awaits backend voice credentials)'
              : ''
          }
          ctaLabel={aiConfigured ? 'Edit AI settings' : 'Set up AI brand calls'}
          ctaVariant="secondary"
          onAction={onConfigureAi}
        />
      </div>
    </section>
  );
}
