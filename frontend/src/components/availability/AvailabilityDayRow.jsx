import { useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
import {
  WEEKDAY_LABELS,
  formatTime12h,
  suggestNextSlot,
  validateDaySlots,
} from '../../utils/availabilityUtils';
import { TimeRangeInput } from './TimeRangeInput';
import { AddHoursControl } from './AddHoursControl';
import { CopyHoursPopover } from './CopyHoursPopover';

export function AvailabilityDayRow({
  dayKey,
  slots,
  weeklyHours,
  dayValidation,
  copyOpen,
  onToggleDayEnabled,
  onCommitAddSlot,
  onCommitEditSlot,
  onRemoveSlot,
  onOpenCopy,
  onCloseCopy,
  onRequestCopy,
}) {
  const isEnabled = slots.length > 0;

  const [addingSlot, setAddingSlot] = useState(null);
  const [editingSlotId, setEditingSlotId] = useState(null);
  const [inlineError, setInlineError] = useState('');

  const handleOpenAdd = () => {
    const next = suggestNextSlot(slots);
    setEditingSlotId(null);
    setInlineError('');
    setAddingSlot({ startTime: next.startTime, endTime: next.endTime });
  };

  const handleOpenEdit = (slot) => {
    setAddingSlot(null);
    setInlineError('');
    setEditingSlotId(slot.id);
    setAddingSlot({ startTime: slot.startTime, endTime: slot.endTime });
  };

  const handleConfirmInline = () => {
    if (!addingSlot) return;

    const candidateList = editingSlotId
      ? slots.map((s) =>
          s.id === editingSlotId
            ? { ...s, startTime: addingSlot.startTime, endTime: addingSlot.endTime }
            : s
        )
      : [...slots, { id: 'candidate_new', ...addingSlot }];

    const { dayError } = validateDaySlots(candidateList);
    if (dayError) {
      setInlineError(dayError);
      return;
    }

    if (editingSlotId) {
      onCommitEditSlot(dayKey, editingSlotId, addingSlot);
    } else {
      onCommitAddSlot(dayKey, addingSlot);
    }

    setAddingSlot(null);
    setEditingSlotId(null);
    setInlineError('');
  };

  const handleCancelInline = () => {
    setAddingSlot(null);
    setEditingSlotId(null);
    setInlineError('');
  };

  const displayedError = inlineError || dayValidation?.dayError || '';

  return (
    <div className={`day-row ${!isEnabled ? 'day-row--disabled' : ''}`.trim()}>
      <div className="day-row__left">
        <label className="day-row__check-label">
          <input
            type="checkbox"
            className="day-row__checkbox"
            checked={isEnabled}
            onChange={(e) => {
              handleCancelInline();
              onToggleDayEnabled(dayKey, e.target.checked);
            }}
          />
          <span className="day-row__name">{WEEKDAY_LABELS[dayKey]}</span>
        </label>
      </div>

      <div className="day-row__slots-col">
        {!isEnabled && !addingSlot ? (
          <span className="day-row__unavailable">Unavailable</span>
        ) : (
          <div className="day-row__slots-stack">
            <div className="day-chips-row">
              {slots.map((slot) => (
                <div
                  key={slot.id}
                  className={`time-chip ${
                    editingSlotId === slot.id ? 'time-chip--editing' : ''
                  }`.trim()}
                >
                  <button
                    type="button"
                    className="time-chip__label"
                    onClick={() => handleOpenEdit(slot)}
                    title="Click to edit hours"
                  >
                    {formatTime12h(slot.startTime)} –{' '}
                    {formatTime12h(slot.endTime)}
                  </button>
                  <button
                    type="button"
                    className="time-chip__remove"
                    onClick={() => {
                      if (editingSlotId === slot.id) handleCancelInline();
                      onRemoveSlot(dayKey, slot.id);
                    }}
                    aria-label="Remove slot"
                  >
                    <X size={11} />
                  </button>
                </div>
              ))}

              {!addingSlot && <AddHoursControl onClick={handleOpenAdd} />}
            </div>

            {addingSlot && (
              <div className="inline-editor-wrap">
                <TimeRangeInput
                  startTime={addingSlot.startTime}
                  endTime={addingSlot.endTime}
                  existingSlots={slots.filter((s) => s.id !== editingSlotId)}
                  hasError={Boolean(inlineError)}
                  onChangeStart={(val) => {
                    setInlineError('');
                    setAddingSlot((prev) => ({ ...prev, startTime: val }));
                  }}
                  onChangeEnd={(val) => {
                    setInlineError('');
                    setAddingSlot((prev) => ({ ...prev, endTime: val }));
                  }}
                  onConfirm={handleConfirmInline}
                  onCancel={handleCancelInline}
                />
                <span className="inline-editor-hint">
                  Times already in your hours are marked in use.
                </span>
              </div>
            )}

            {displayedError && (
              <span className="field__error" role="alert">
                <AlertCircle
                  size={12}
                  style={{ flexShrink: 0, marginTop: '2px' }}
                />
                <span>{displayedError}</span>
              </span>
            )}
          </div>
        )}
      </div>

      <div className="day-row__actions">
        <div className="day-row__copy-wrap">
          <button
            type="button"
            className="copy-day-btn"
            disabled={!isEnabled}
            onClick={() => (copyOpen ? onCloseCopy() : onOpenCopy(dayKey))}
            aria-expanded={copyOpen}
            title={`Copy ${WEEKDAY_LABELS[dayKey]} hours`}
          >
            <span>Copy</span>
          </button>

          {copyOpen && (
            <CopyHoursPopover
              sourceDay={dayKey}
              weeklyHours={weeklyHours}
              onClose={onCloseCopy}
              onRequestCopy={(targetDays) => onRequestCopy(dayKey, targetDays)}
            />
          )}
        </div>
      </div>
    </div>
  );
}
