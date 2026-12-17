import { AlertCircle, Phone, Video } from 'lucide-react';

const ALL_DURATIONS = [15, 30, 60];

export function BookingPricingForm({
  callTypes,
  durations,
  prices,
  onToggleCallType,
  onToggleDuration,
  onChangePrice,
  errors = {},
}) {
  const activeTypes = [
    callTypes.video ? { id: 'video', label: 'Video Call', icon: Video } : null,
    callTypes.voice ? { id: 'voice', label: 'Voice Call', icon: Phone } : null,
  ].filter(Boolean);

  return (
    <section className="config-section">
      <div className="config-section__header">
        <h2 className="heading-md">Call Types, Durations &amp; Pricing</h2>
        <p className="text-subtitle">
          Choose which call formats and durations you offer and set prices in INR.
        </p>
      </div>

      <div className="config-field-group">
        <span className="text-label">Booking Type</span>
        <div className="chip-row">
          <button
            type="button"
            className={`toggle-chip ${
              callTypes.video ? 'toggle-chip--active' : ''
            }`.trim()}
            onClick={() => onToggleCallType('video')}
            aria-pressed={callTypes.video}
          >
            <Video size={15} />
            <span>Video calls</span>
          </button>

          <button
            type="button"
            className={`toggle-chip ${
              callTypes.voice ? 'toggle-chip--active' : ''
            }`.trim()}
            onClick={() => onToggleCallType('voice')}
            aria-pressed={callTypes.voice}
          >
            <Phone size={15} />
            <span>Voice calls</span>
          </button>
        </div>
        {errors.callTypes && (
          <span className="field__error" role="alert">
            <AlertCircle size={13} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{errors.callTypes}</span>
          </span>
        )}
      </div>

      <div className="config-field-group">
        <span className="text-label">Call Duration</span>
        <div className="chip-row">
          {ALL_DURATIONS.map((dur) => {
            const active = durations.includes(dur);
            return (
              <button
                key={dur}
                type="button"
                className={`toggle-chip ${
                  active ? 'toggle-chip--active' : ''
                }`.trim()}
                onClick={() => onToggleDuration(dur)}
                aria-pressed={active}
              >
                <span>{dur} minutes</span>
              </button>
            );
          })}
        </div>
        {errors.durations && (
          <span className="field__error" role="alert">
            <AlertCircle size={13} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{errors.durations}</span>
          </span>
        )}
      </div>

      {activeTypes.length > 0 && durations.length > 0 && (
        <div className="config-field-group">
          <span className="text-label">Pricing (INR)</span>
          <div className="pricing-list">
            {activeTypes.map((type) =>
              [...durations]
                .sort((a, b) => a - b)
                .map((dur) => {
                  const priceKey = `${type.id}_${dur}`;
                  const Icon = type.icon;
                  const priceError = errors.prices?.[priceKey];

                  return (
                    <div key={priceKey} className="pricing-row">
                      <div className="pricing-row__info">
                        <span className="pricing-row__icon" aria-hidden="true">
                          <Icon size={15} />
                        </span>
                        <div>
                          <div className="pricing-row__title">{type.label}</div>
                          <div className="text-caption">{dur} min session</div>
                        </div>
                      </div>

                      <div className="pricing-row__input-col">
                        <div className="field__input-wrap">
                          <span className="field__prefix">₹</span>
                          <input
                            type="number"
                            min={1}
                            step={1}
                            aria-label={`${type.label} ${dur} minutes price in INR`}
                            className={`field__input field__input--with-prefix pricing-row__input ${
                              priceError ? 'field__input--error' : ''
                            }`.trim()}
                            value={prices[priceKey] ?? ''}
                            onChange={(e) =>
                              onChangePrice(priceKey, e.target.value)
                            }
                          />
                        </div>
                        {priceError && (
                          <span className="field__error" role="alert">
                            <AlertCircle
                              size={12}
                              style={{ flexShrink: 0, marginTop: '2px' }}
                            />
                            <span>{priceError}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
            )}
          </div>
        </div>
      )}
    </section>
  );
}
