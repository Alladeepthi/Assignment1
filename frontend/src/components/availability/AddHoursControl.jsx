import { Plus } from 'lucide-react';

export function AddHoursControl({ onClick, disabled = false }) {
  return (
    <button
      type="button"
      className="add-hours-icon-btn"
      onClick={onClick}
      disabled={disabled}
      aria-label="Add hours"
      title="Add hours"
    >
      <Plus size={14} />
    </button>
  );
}
