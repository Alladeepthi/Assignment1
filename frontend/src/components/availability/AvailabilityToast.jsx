import { Check } from 'lucide-react';

export function AvailabilityToast({ message, actionLabel, onAction }) {
  if (!message) return null;

  return (
    <div className="avail-toast" role="status" aria-live="polite">
      <Check size={14} strokeWidth={2.5} />
      <span>{message}</span>
      {actionLabel && onAction && (
        <button
          type="button"
          className="avail-toast__action"
          onClick={onAction}
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
