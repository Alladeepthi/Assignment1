import { Layers, Link2, Sparkles } from 'lucide-react';

export const THEME_SWATCHES = [
  { name: 'Purple', value: '#6236FF' },
  { name: 'Charcoal', value: '#171717' },
  { name: 'Orange', value: '#F97316' },
  { name: 'Red', value: '#EF4444' },
];

export const FONT_OPTIONS = [
  { id: 'Geist', label: 'Geist', cssFamily: "'Geist', 'Inter', sans-serif" },
  { id: 'Figtree', label: 'Figtree', cssFamily: "'Figtree', 'Inter', sans-serif" },
  { id: 'DM Sans', label: 'DM Sans', cssFamily: "'DM Sans', 'Inter', sans-serif" },
  { id: 'Urbanist', label: 'Urbanist', cssFamily: "'Urbanist', 'Inter', sans-serif" },
];

const FEATURE_NOTES = [
  {
    icon: Layers,
    text: 'Post exclusive content for your subscribers.',
  },
  {
    icon: Sparkles,
    text: 'Set memberships & one-off unlocks.',
  },
  {
    icon: Link2,
    text: 'Replace every other bio link with this one.',
  },
];

export function CustomizationPanel({ website, onChangeWebsite }) {
  const activeColor = website?.accentColor || '#6236FF';
  const activeFont = website?.font || 'Geist';

  return (
    <aside className="builder-sidebar-stack" aria-label="Website customization">
      <div className="builder-customize-card">
        <div className="builder-customize-card__head">
          <h2 className="heading-md">Make it yours</h2>
          <p className="text-subtitle" style={{ marginTop: '4px' }}>
            Pick a look for your site. You can change this anytime.
          </p>
        </div>

        <div className="sidebar-section">
          <span className="builder-section-label">Color</span>
          <div className="swatch-row">
            {THEME_SWATCHES.map((swatch) => {
              const isActive =
                activeColor.toLowerCase() === swatch.value.toLowerCase();
              return (
                <button
                  key={swatch.value}
                  type="button"
                  className="swatch-labeled-btn"
                  onClick={() =>
                    onChangeWebsite({ accentColor: swatch.value })
                  }
                  aria-label={`${swatch.name} theme color`}
                  aria-pressed={isActive}
                >
                  <span
                    className={`swatch-btn ${
                      isActive ? 'swatch-btn--active' : ''
                    }`.trim()}
                    style={{ backgroundColor: swatch.value }}
                  />
                  <span
                    className={`swatch-labeled-btn__name ${
                      isActive ? 'swatch-labeled-btn__name--active' : ''
                    }`.trim()}
                  >
                    {swatch.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="sidebar-section">
          <span className="builder-section-label">Font</span>
          <div className="font-option-list">
            {FONT_OPTIONS.map((font) => {
              const isActive = activeFont === font.id;
              return (
                <button
                  key={font.id}
                  type="button"
                  className={`font-option ${
                    isActive ? 'font-option--active' : ''
                  }`.trim()}
                  style={{ fontFamily: font.cssFamily }}
                  onClick={() => onChangeWebsite({ font: font.id })}
                  aria-pressed={isActive}
                >
                  <span className="font-option__sample">Aa</span>
                  <span className="font-option__name">{font.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="builder-benefits-card">
        {FEATURE_NOTES.map(({ icon: Icon, text }) => (
          <div key={text} className="builder-benefits-card__item">
            <Icon size={14} className="builder-benefits-card__icon" aria-hidden="true" />
            <span>{text}</span>
          </div>
        ))}
      </div>
    </aside>
  );
}
