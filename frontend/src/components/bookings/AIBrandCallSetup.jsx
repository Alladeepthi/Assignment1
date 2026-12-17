import { useState } from 'react';
import { Bot, Info } from 'lucide-react';
import { PrimaryButton } from '../common/PrimaryButton';
import { SecondaryButton } from '../common/SecondaryButton';
import { InputField } from '../common/InputField';

export function AIBrandCallSetup({
  initialConfig,
  onSave,
  onSkip,
  saving = false,
}) {
  const [form, setForm] = useState(() => ({ ...initialConfig }));

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <form className="config-card" onSubmit={handleSubmit}>
      <div className="ai-header-row">
        <div className="ai-header-row__icon" aria-hidden="true">
          <Bot size={20} />
        </div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h2 className="heading-md">AI Brand Calls</h2>
            <span className="setup-badge setup-badge--accent">Optional</span>
          </div>
          <p className="text-subtitle" style={{ marginTop: '2px' }}>
            Your AI agent talks in your voice, finds out budget and timeline,
            and sends you a summary.
          </p>
        </div>
      </div>

      <div className="info-banner">
        <Info size={15} style={{ flexShrink: 0, marginTop: '2px' }} />
        <span>
          Mock configuration mode: preferences are saved locally and to the
          backend API. Live AI voice calling activates once voice provider
          credentials are connected.
        </span>
      </div>

      <label className="rule-toggle-row">
        <div>
          <div className="text-label">Enable AI Brand Call Assistant</div>
          <div className="text-caption">
            Screen inbound brand collaboration calls automatically before booking.
          </div>
        </div>
        <input
          type="checkbox"
          className="switch-input"
          checked={Boolean(form.enabled)}
          onChange={(e) => updateField('enabled', e.target.checked)}
        />
      </label>

      <div className="field">
        <label htmlFor="ai-intro" className="field__label">
          AI Agent Introduction
        </label>
        <textarea
          id="ai-intro"
          rows={3}
          className="field__textarea"
          value={form.introMessage}
          onChange={(e) => updateField('introMessage', e.target.value)}
          placeholder="How should your AI assistant greet brand representatives?"
        />
      </div>

      <div className="config-field-group">
        <span className="text-label">Qualification Questions</span>

        <label className="checkbox-card">
          <input
            type="checkbox"
            checked={Boolean(form.askBudget)}
            onChange={(e) => updateField('askBudget', e.target.checked)}
          />
          <div style={{ flex: 1 }}>
            <div className="text-label">Ask for campaign budget</div>
            {form.askBudget && (
              <div style={{ marginTop: '8px' }}>
                <InputField
                  aria-label="Budget question prompt"
                  value={form.budgetPrompt}
                  onChange={(e) => updateField('budgetPrompt', e.target.value)}
                  placeholder="What is your target budget range?"
                />
              </div>
            )}
          </div>
        </label>

        <label className="checkbox-card">
          <input
            type="checkbox"
            checked={Boolean(form.askTimeline)}
            onChange={(e) => updateField('askTimeline', e.target.checked)}
          />
          <div style={{ flex: 1 }}>
            <div className="text-label">Ask for campaign timeline</div>
            {form.askTimeline && (
              <div style={{ marginTop: '8px' }}>
                <InputField
                  aria-label="Timeline question prompt"
                  value={form.timelinePrompt}
                  onChange={(e) =>
                    updateField('timelinePrompt', e.target.value)
                  }
                  placeholder="When are you looking to launch?"
                />
              </div>
            )}
          </div>
        </label>
      </div>

      <div className="field">
        <label htmlFor="summary-pref" className="field__label">
          Call Summary Preference
        </label>
        <select
          id="summary-pref"
          className="field__input"
          value={form.summaryPreference}
          onChange={(e) => updateField('summaryPreference', e.target.value)}
        >
          <option value="email_and_dashboard">
            Instant email + dashboard summary
          </option>
          <option value="dashboard_only">Dashboard summary only</option>
          <option value="daily_digest">Daily digest email</option>
        </select>
      </div>

      <div className="config-footer-actions">
        <SecondaryButton
          type="button"
          className="btn--auto"
          onClick={onSkip}
          disabled={saving}
        >
          Skip for Now
        </SecondaryButton>

        <PrimaryButton type="submit" className="btn--auto" loading={saving}>
          Save Settings
        </PrimaryButton>
      </div>
    </form>
  );
}
