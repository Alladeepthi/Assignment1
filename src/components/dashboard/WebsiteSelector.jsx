import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ChevronDown, Copy, ExternalLink, Palette } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export function WebsiteSelector({ onNavigate }) {
  const navigate = useNavigate();
  const { state } = useAuth();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const containerRef = useRef(null);

  const { profile } = state;
  const username = profile?.username || 'creator';
  const initials =
    [profile?.firstName?.[0], profile?.lastName?.[0]]
      .filter(Boolean)
      .join('')
      .toUpperCase() || 'C';

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleCopy = async () => {
    const url = `https://creators.app/${username}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Clipboard fallback ignored cleanly
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const goTo = (path) => {
    setOpen(false);
    onNavigate?.();
    navigate(path);
  };

  return (
    <div className="sidebar-website" ref={containerRef}>
      <div className="sidebar-section-label">YOUR WEBSITE</div>

      <button
        type="button"
        className="website-selector-btn"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className="website-selector-btn__left">
          {profile?.avatarUrl ? (
            <img
              src={profile.avatarUrl}
              alt={username}
              className="sidebar-avatar-sm"
            />
          ) : (
            <span className="sidebar-avatar-sm sidebar-avatar-sm--initials">
              {initials}
            </span>
          )}
          <span className="website-selector-btn__url">
            Creators.app/{username}
          </span>
        </span>
        <ChevronDown size={14} className="website-selector-btn__chevron" />
      </button>

      {open && (
        <div className="sidebar-popover" role="menu">
          <button
            type="button"
            className="sidebar-popover__item"
            role="menuitem"
            onClick={() => goTo('/onboarding/website-preview')}
          >
            <Palette size={14} />
            <span>Customize Website</span>
          </button>
          <button
            type="button"
            className="sidebar-popover__item"
            role="menuitem"
            onClick={() => goTo('/dashboard/bookings/preview')}
          >
            <ExternalLink size={14} />
            <span>Preview Booking Page</span>
          </button>
          <button
            type="button"
            className="sidebar-popover__item"
            role="menuitem"
            onClick={handleCopy}
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            <span>{copied ? 'Link Copied' : 'Copy Website URL'}</span>
          </button>
        </div>
      )}
    </div>
  );
}
