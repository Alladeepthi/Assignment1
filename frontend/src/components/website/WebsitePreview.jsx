import { useState } from 'react';
import { Calendar, CheckCircle2, Lock, Sparkles, Users } from 'lucide-react';
import { FONT_OPTIONS } from './CustomizationPanel';

const FEED_TABS = ['All', 'Members Only', 'Posts'];

export function WebsitePreview({ profile, website }) {
  const [activeTab, setActiveTab] = useState('All');

  const fullName =
    [profile?.firstName, profile?.lastName].filter(Boolean).join(' ') ||
    'Aanya Kapoor';
  const username = profile?.username || 'aanya';
  const initials =
    [profile?.firstName?.[0], profile?.lastName?.[0]]
      .filter(Boolean)
      .join('')
      .toUpperCase() || 'AK';

  const accentColor = website?.accentColor || '#6236FF';
  const fontId = website?.font || 'Geist';
  const fontFamily =
    FONT_OPTIONS.find((f) => f.id === fontId)?.cssFamily ||
    "'Geist', 'Inter', sans-serif";
  const tagline =
    website?.tagline ||
    'Movement coach & creator sharing mindful strength, mobility, and daily routines.';

  return (
    <div
      className="preview-browser"
      style={{ '--preview-accent': accentColor, fontFamily }}
      aria-label="Live creator website preview"
    >
      <div className="preview-browser__bar">
        <div className="landing-media__dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className="preview-browser__address">
          <Lock size={10} aria-hidden="true" />
          <span>creators.app/{username}</span>
        </div>
        <span style={{ width: '36px' }} aria-hidden="true" />
      </div>

      <div className="preview-site-v2">
        <div className="preview-site-v2__nav">
          <div className="preview-site-v2__nav-links">
            <span className="preview-site-v2__nav-link preview-site-v2__nav-link--active">
              Feed
            </span>
            <span className="preview-site-v2__nav-link">Subscribers</span>
          </div>
          <div className="preview-site-v2__nav-actions">
            <span className="preview-site-v2__mini-ghost">Log In</span>
            <span
              className="preview-site-v2__mini-cta"
              style={{ backgroundColor: accentColor }}
            >
              Join
            </span>
          </div>
        </div>

        <div className="preview-site-v2__grid">
          {/* Left creator profile column */}
          <div className="preview-profile-col">
            <div className="preview-cover-card">
              <div
                className="preview-cover-card__art"
                style={{
                  background: `linear-gradient(135deg, ${accentColor}24 0%, #e7dcd3 55%, #d6cbbd 100%)`,
                }}
              >
                <div className="preview-cover-card__shape" />
              </div>

              <div className="preview-cover-card__body">
                <div className="preview-cover-card__avatar-wrap">
                  {profile?.avatarUrl ? (
                    <img
                      src={profile.avatarUrl}
                      alt={fullName}
                      className="preview-cover-card__avatar"
                    />
                  ) : (
                    <div
                      className="preview-cover-card__avatar preview-cover-card__avatar--initials"
                      style={{ color: accentColor }}
                    >
                      {initials}
                    </div>
                  )}
                </div>

                <div className="preview-cover-card__name">
                  <span>{fullName}</span>
                  <CheckCircle2 size={12} color={accentColor} aria-hidden="true" />
                </div>
                <div className="preview-cover-card__handle">
                  creators.app/{username}
                </div>
                <p className="preview-cover-card__bio">{tagline}</p>

                <div className="preview-cover-card__buttons">
                  <span
                    className="preview-cover-card__btn-primary"
                    style={{ backgroundColor: accentColor }}
                  >
                    Join Now
                  </span>
                  <span className="preview-cover-card__btn-secondary">
                    <Calendar size={10} aria-hidden="true" />
                    <span>Book 1:1</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="preview-highlights-box">
              <span className="preview-highlights-box__title">Highlights</span>
              <div className="preview-highlights-box__pills">
                <span />
                <span />
              </div>
            </div>
          </div>

          {/* Center feed column */}
          <div className="preview-feed-col">
            <div className="preview-feed-tabs" role="tablist" aria-label="Feed filter">
              {FEED_TABS.map((tab) => {
                const isActive = activeTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`preview-feed-tab ${
                      isActive ? 'preview-feed-tab--active' : ''
                    }`.trim()}
                    onClick={() => setActiveTab(tab)}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>

            <div className="preview-post-card">
              <div className="preview-post-collage">
                <div className="preview-post-tile preview-post-tile--lg" />
                <div className="preview-post-collage__side">
                  <div className="preview-post-tile" />
                  <div className="preview-post-tile preview-post-tile--more">
                    <span>+3</span>
                  </div>
                </div>
              </div>
              <div className="preview-post-card__caption">
                <strong>Weekly studio notes &amp; behind-the-scenes</strong>
                <span>Exclusive guides, routines, and member Q&amp;As.</span>
              </div>
            </div>

            <div className="preview-post-card preview-post-card--compact">
              <div className="preview-post-row-tiles">
                <div className="preview-post-tile" />
                <div className="preview-post-tile" />
              </div>
            </div>
          </div>

          {/* Right event + subscriptions column */}
          <div className="preview-right-col">
            <div className="preview-spotlight-card">
              <span
                className="preview-spotlight-card__badge"
                style={{ backgroundColor: accentColor }}
              >
                <Sparkles size={9} aria-hidden="true" />
                <span>LIVE SESSION</span>
              </span>
              <div className="preview-spotlight-card__title">
                Live Q&amp;A: Building a Daily Routine
              </div>
              <div className="preview-spotlight-card__meta">
                Thu · 7:00 PM IST · Members
              </div>
            </div>

            <div className="preview-sub-card">
              <div className="preview-sub-card__header">
                <Users size={11} aria-hidden="true" />
                <span>Subscriptions</span>
              </div>

              <div className="preview-sub-tier">
                <div>
                  <div className="preview-sub-tier__name">Community</div>
                  <div className="preview-sub-tier__price">₹199 / mo</div>
                </div>
                <span
                  className="preview-sub-tier__btn"
                  style={{ backgroundColor: accentColor }}
                >
                  Subscribe
                </span>
              </div>

              <div className="preview-sub-tier">
                <div>
                  <div className="preview-sub-tier__name">Inner Circle</div>
                  <div className="preview-sub-tier__price">₹499 / mo</div>
                </div>
                <span
                  className="preview-sub-tier__btn"
                  style={{ backgroundColor: accentColor }}
                >
                  Subscribe
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
