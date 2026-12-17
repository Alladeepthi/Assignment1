import { useState } from 'react';
import { Check, Copy, ExternalLink, Globe } from 'lucide-react';

export function FloatingBookingLink({ username = 'creator', onCopied }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const publicUrl = `${window.location.origin}/book/${username}`;
    try {
      await navigator.clipboard.writeText(publicUrl);
    } catch {
      // Clipboard fallback ignored cleanly
    }
    setCopied(true);
    onCopied?.();
    setTimeout(() => setCopied(false), 1800);
  };

  const handleOpen = () => {
    window.open(`/book/${username}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <aside className="floating-booking-widget" aria-label="Your booking link">
      <div className="floating-booking-widget__left">
        <span className="floating-booking-widget__icon" aria-hidden="true">
          <Globe size={15} />
        </span>
        <div className="floating-booking-widget__text">
          <div className="floating-booking-widget__label">Your booking page</div>
          <div className="floating-booking-widget__url">
            creator.link/{username}
          </div>
        </div>
      </div>

      <div className="floating-booking-widget__actions">
        <button
          type="button"
          className="floating-widget-btn"
          onClick={handleCopy}
        >
          {copied ? <Check size={13} /> : <Copy size={13} />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>

        <button
          type="button"
          className="floating-widget-btn floating-widget-btn--dark"
          onClick={handleOpen}
        >
          <span>Open</span>
          <ExternalLink size={12} />
        </button>
      </div>
    </aside>
  );
}
