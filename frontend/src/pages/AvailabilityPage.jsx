import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useBlocker } from 'react-router-dom';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { AvailabilityHeader } from '../components/availability/AvailabilityHeader';
import { WeeklyHoursCard } from '../components/availability/WeeklyHoursCard';
import { UnavailableDaysCard } from '../components/availability/UnavailableDaysCard';
import { BookingRulesCard } from '../components/availability/BookingRulesCard';
import { BarterCollaborationsCard } from '../components/availability/BarterCollaborationsCard';
import { CopyHoursConfirmation } from '../components/availability/CopyHoursConfirmation';
import { UnavailableDaysModal } from '../components/availability/UnavailableDaysModal';
import { UnsavedChangesModal } from '../components/availability/UnsavedChangesModal';
import { AvailabilityToast } from '../components/availability/AvailabilityToast';
import { FloatingBookingLink } from '../components/availability/FloatingBookingLink';
import { useAuth } from '../hooks/useAuth';
import { useBookings } from '../hooks/useBookings';
import {
  createSlotId,
  DEFAULT_BOOKING_RULES,
  shiftWeeklyHoursTimezone,
  validateAvailabilityConfig,
} from '../utils/availabilityUtils';

export function AvailabilityPage() {
  const { state: authState } = useAuth();
  const { bookingState, saveAvailabilityConfig } = useBookings();

  const savedConfig = bookingState.availabilityConfig;

  const [draft, setDraft] = useState(() => structuredClone(savedConfig));
  const [previousDaySlots, setPreviousDaySlots] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [unavailModalOpen, setUnavailModalOpen] = useState(false);
  const [pendingCopy, setPendingCopy] = useState(null);
  const [showValidation, setShowValidation] = useState(false);

  const toastTimerRef = useRef(null);

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(''), 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const isDirty = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(savedConfig),
    [draft, savedConfig]
  );

  useEffect(() => {
    if (!isDirty) {
      setDraft(structuredClone(savedConfig));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [savedConfig]);

  useEffect(() => {
    if (!isDirty) return undefined;
    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      isDirty && currentLocation.pathname !== nextLocation.pathname
  );

  const validation = useMemo(() => validateAvailabilityConfig(draft), [draft]);

  const handleChangeTimezone = (nextTz) => {
    setDraft((prev) => ({
      ...prev,
      timezone: nextTz,
      weeklyHours: shiftWeeklyHoursTimezone(
        prev.weeklyHours,
        prev.timezone,
        nextTz
      ),
    }));
  };

  const handleToggleDayEnabled = (dayKey, enabled) => {
    setDraft((prev) => {
      const currentSlots = prev.weeklyHours[dayKey] || [];
      if (!enabled) {
        if (currentSlots.length > 0) {
          setPreviousDaySlots((cache) => ({
            ...cache,
            [dayKey]: currentSlots,
          }));
        }
        return {
          ...prev,
          weeklyHours: {
            ...prev.weeklyHours,
            [dayKey]: [],
          },
        };
      }

      const restored = previousDaySlots[dayKey]?.length
        ? previousDaySlots[dayKey]
        : [{ id: createSlotId(dayKey), startTime: '10:00', endTime: '18:00' }];

      return {
        ...prev,
        weeklyHours: {
          ...prev.weeklyHours,
          [dayKey]: restored,
        },
      };
    });
  };

  const handleCommitAddSlot = (dayKey, slotValues) => {
    setShowValidation(true);
    setDraft((prev) => ({
      ...prev,
      weeklyHours: {
        ...prev.weeklyHours,
        [dayKey]: [
          ...(prev.weeklyHours[dayKey] || []),
          { id: createSlotId(dayKey), ...slotValues },
        ],
      },
    }));
  };

  const handleCommitEditSlot = (dayKey, slotId, slotValues) => {
    setShowValidation(true);
    setDraft((prev) => ({
      ...prev,
      weeklyHours: {
        ...prev.weeklyHours,
        [dayKey]: (prev.weeklyHours[dayKey] || []).map((slot) =>
          slot.id === slotId ? { ...slot, ...slotValues } : slot
        ),
      },
    }));
  };

  const handleRemoveSlot = (dayKey, slotId) => {
    setDraft((prev) => ({
      ...prev,
      weeklyHours: {
        ...prev.weeklyHours,
        [dayKey]: (prev.weeklyHours[dayKey] || []).filter(
          (slot) => slot.id !== slotId
        ),
      },
    }));
  };

  const applyCopyHours = (sourceDay, targetDays) => {
    setDraft((prev) => {
      const sourceSlots = prev.weeklyHours[sourceDay] || [];
      const updated = { ...prev.weeklyHours };
      for (const target of targetDays) {
        updated[target] = sourceSlots.map((s) => ({
          id: createSlotId(target),
          startTime: s.startTime,
          endTime: s.endTime,
        }));
      }
      return {
        ...prev,
        weeklyHours: updated,
      };
    });
    showToast('Hours copied.');
  };

  const handleRequestCopy = (sourceDay, targetDays) => {
    const conflictingDays = targetDays.filter((target) => {
      const currentTarget = draft.weeklyHours[target] || [];
      const savedTarget = savedConfig.weeklyHours?.[target] || [];
      const hasExistingHours = currentTarget.length > 0;
      const wasModified =
        JSON.stringify(currentTarget) !== JSON.stringify(savedTarget);
      return hasExistingHours || wasModified;
    });

    if (conflictingDays.length > 0) {
      setPendingCopy({ sourceDay, targetDays, conflictingDays });
      return;
    }

    applyCopyHours(sourceDay, targetDays);
  };

  const handleAddUnavailableEntry = (entry) => {
    setDraft((prev) => ({
      ...prev,
      unavailableDays: [...(prev.unavailableDays || []), entry],
    }));
  };

  const handleRemoveUnavailableEntry = (entryId) => {
    setDraft((prev) => ({
      ...prev,
      unavailableDays: (prev.unavailableDays || []).filter(
        (item) => item.id !== entryId
      ),
    }));
  };

  const handleChangeRule = (field, value) => {
    setDraft((prev) => ({
      ...prev,
      bookingRules: {
        ...prev.bookingRules,
        [field]: value,
      },
    }));
  };

  const handleResetRecommended = () => {
    setDraft((prev) => ({
      ...prev,
      bookingRules: { ...DEFAULT_BOOKING_RULES },
    }));
  };

  const handleSave = async () => {
    setShowValidation(true);
    if (!validation.isValid) {
      return false;
    }

    setIsSaving(true);
    try {
      await saveAvailabilityConfig(draft);
      showToast('Availability saved · Your booked calls stay as they are');
      return true;
    } finally {
      setIsSaving(false);
    }
  };

  const handleDiscardAndContinue = () => {
    setDraft(structuredClone(savedConfig));
    setShowValidation(false);
    blocker.proceed?.();
  };

  const handleSaveAndContinue = async () => {
    const ok = await handleSave();
    if (ok) {
      blocker.proceed?.();
    } else {
      blocker.reset?.();
    }
  };

  const username = authState.profile?.username || 'creator';
  const displayedDayErrors =
    showValidation || Object.keys(validation.dayErrors).length > 0
      ? validation.dayErrors
      : {};

  return (
    <DashboardLayout>
      <div className="avail-page">
        <AvailabilityHeader
          timezone={draft.timezone}
          onChangeTimezone={handleChangeTimezone}
          isDirty={isDirty}
          isSaving={isSaving}
          onSave={handleSave}
        />

        <div className="avail-columns">
          <div className="avail-columns__left">
            <WeeklyHoursCard
              weeklyHours={draft.weeklyHours}
              dayErrors={displayedDayErrors}
              scheduleError={showValidation ? validation.scheduleError : ''}
              onToggleDayEnabled={handleToggleDayEnabled}
              onCommitAddSlot={handleCommitAddSlot}
              onCommitEditSlot={handleCommitEditSlot}
              onRemoveSlot={handleRemoveSlot}
              onRequestCopy={handleRequestCopy}
            />
          </div>

          <div className="avail-columns__right">
            <UnavailableDaysCard
              entries={draft.unavailableDays || []}
              onOpenModal={() => setUnavailModalOpen(true)}
              onRemoveEntry={handleRemoveUnavailableEntry}
            />

            <BookingRulesCard
              rules={draft.bookingRules}
              onChangeRule={handleChangeRule}
              onResetRecommended={handleResetRecommended}
            />

            <BarterCollaborationsCard
              barterEligibility={draft.barterEligibility}
            />
          </div>
        </div>

        <FloatingBookingLink
          username={username}
          onCopied={() => showToast('Booking link copied.')}
        />
      </div>

      <AvailabilityToast message={toastMessage} />

      <UnavailableDaysModal
        isOpen={unavailModalOpen}
        existingEntries={draft.unavailableDays || []}
        onClose={() => setUnavailModalOpen(false)}
        onAddEntry={handleAddUnavailableEntry}
      />

      <CopyHoursConfirmation
        isOpen={Boolean(pendingCopy)}
        sourceDay={pendingCopy?.sourceDay}
        conflictingDays={pendingCopy?.conflictingDays || []}
        targetDays={pendingCopy?.targetDays || []}
        onCancel={() => setPendingCopy(null)}
        onConfirm={() => {
          if (pendingCopy) {
            applyCopyHours(pendingCopy.sourceDay, pendingCopy.targetDays);
          }
          setPendingCopy(null);
        }}
      />

      <UnsavedChangesModal
        isOpen={blocker.state === 'blocked'}
        saving={isSaving}
        onCancel={() => blocker.reset?.()}
        onDiscard={handleDiscardAndContinue}
        onSaveChanges={handleSaveAndContinue}
      />
    </DashboardLayout>
  );
}
