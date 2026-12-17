export const WEEKDAY_KEYS = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
];

export const WEEKDAY_LABELS = {
  monday: 'Monday',
  tuesday: 'Tuesday',
  wednesday: 'Wednesday',
  thursday: 'Thursday',
  friday: 'Friday',
  saturday: 'Saturday',
  sunday: 'Sunday',
};

export const TIMEZONE_OPTIONS = [
  { value: 'Asia/Kolkata', label: 'Asia/Kolkata (IST)', offsetMinutes: 330 },
  { value: 'America/New_York', label: 'America/New_York (EST)', offsetMinutes: -300 },
  { value: 'America/Los_Angeles', label: 'America/Los_Angeles (PST)', offsetMinutes: -480 },
  { value: 'Europe/London', label: 'Europe/London (GMT)', offsetMinutes: 0 },
  { value: 'Asia/Singapore', label: 'Asia/Singapore (SGT)', offsetMinutes: 480 },
  { value: 'UTC', label: 'UTC', offsetMinutes: 0 },
];

export const DEFAULT_BOOKING_RULES = {
  breakBetweenCalls: 15,
  noticeBeforeBooking: 24,
  bookUpToDays: 30,
};

export function getTodayIsoDate() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysIso(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatOffsetDateLabel(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function formatOffsetBadge(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return {
    top:
      offsetDays === 0
        ? 'TODAY'
        : d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(),
    num: String(d.getDate()),
  };
}

export function getDynamicUpcomingWindow(minutesFromNow = 10, durationMinutes = 30) {
  const start = new Date(Date.now() + minutesFromNow * 60 * 1000);
  const end = new Date(start.getTime() + durationMinutes * 60 * 1000);
  const opensAt = new Date(start.getTime() - 10 * 60 * 1000);

  const fmt = (dt) =>
    dt.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });

  return {
    startLabel: fmt(start),
    endLabel: fmt(end),
    rangeLabel: `${fmt(start)} – ${fmt(end)}`,
    opensAtLabel: fmt(opensAt),
  };
}

export const DEFAULT_AVAILABILITY_CONFIG = {
  timezone: 'Asia/Kolkata',
  weeklyHours: {
    monday: [
      { id: 'mon_1', startTime: '10:00', endTime: '13:00' },
      { id: 'mon_2', startTime: '15:00', endTime: '18:00' },
    ],
    tuesday: [
      { id: 'tue_1', startTime: '10:00', endTime: '13:00' },
      { id: 'tue_2', startTime: '14:00', endTime: '18:00' },
    ],
    wednesday: [{ id: 'wed_1', startTime: '10:00', endTime: '18:00' }],
    thursday: [
      { id: 'thu_1', startTime: '11:00', endTime: '13:00' },
      { id: 'thu_2', startTime: '14:00', endTime: '18:00' },
    ],
    friday: [{ id: 'fri_1', startTime: '10:00', endTime: '16:00' }],
    saturday: [{ id: 'sat_1', startTime: '11:00', endTime: '14:00' }],
    sunday: [],
  },
  unavailableDays: [
    {
      id: 'unavail_default_1',
      startDate: addDaysIso(7),
      endDate: addDaysIso(10),
      reason: 'Travelling',
      allDay: true,
    },
  ],
  bookingRules: { ...DEFAULT_BOOKING_RULES },
  barterEligibility: {
    followerCount: 4800,
    eligible: true,
  },
};

export function createSlotId(prefix = 'slot') {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export function timeToMinutes(hhmm) {
  const [h, m] = String(hhmm || '00:00')
    .split(':')
    .map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return 0;
  return h * 60 + m;
}

export function minutesToTime(totalMinutes) {
  const clamped = Math.max(0, Math.min(23 * 60 + 45, totalMinutes));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatTime12h(hhmm) {
  const [hRaw, mRaw] = String(hhmm || '00:00')
    .split(':')
    .map(Number);
  const h = Number.isFinite(hRaw) ? hRaw : 0;
  const m = Number.isFinite(mRaw) ? mRaw : 0;
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

export function buildTimeOptions(stepMinutes = 30) {
  const options = [];
  for (let mins = 0; mins <= 23 * 60 + 30; mins += stepMinutes) {
    const value = minutesToTime(mins);
    options.push({ value, label: formatTime12h(value) });
  }
  return options;
}

export function getTimezoneOffsetMinutes(tzValue) {
  const match = TIMEZONE_OPTIONS.find((t) => t.value === tzValue);
  return match ? match.offsetMinutes : 0;
}

export function shiftWeeklyHoursTimezone(weeklyHours, fromTz, toTz) {
  const delta = getTimezoneOffsetMinutes(toTz) - getTimezoneOffsetMinutes(fromTz);
  if (!delta) return weeklyHours;

  const shifted = {};
  for (const day of WEEKDAY_KEYS) {
    const slots = weeklyHours[day] || [];
    shifted[day] = slots.map((slot) => {
      const startMins = timeToMinutes(slot.startTime) + delta;
      const endMins = timeToMinutes(slot.endTime) + delta;
      const wrappedStart = ((startMins % 1440) + 1440) % 1440;
      const duration = Math.max(30, endMins - startMins);
      const boundedStart = Math.min(wrappedStart, 23 * 60);
      const boundedEnd = Math.min(boundedStart + duration, 23 * 60 + 30);
      return {
        ...slot,
        startTime: minutesToTime(boundedStart),
        endTime: minutesToTime(boundedEnd),
      };
    });
  }
  return shifted;
}

export function validateDaySlots(slots = []) {
  const slotErrors = {};
  let dayError = '';

  const seen = new Set();

  for (let i = 0; i < slots.length; i += 1) {
    const current = slots[i];
    const start = timeToMinutes(current.startTime);
    const end = timeToMinutes(current.endTime);

    if (end <= start) {
      slotErrors[current.id] = 'End time must be after start time.';
      continue;
    }

    const sig = `${start}-${end}`;
    if (seen.has(sig)) {
      slotErrors[current.id] = 'Duplicate time slot.';
      continue;
    }
    seen.add(sig);

    for (let j = 0; j < slots.length; j += 1) {
      if (i === j) continue;
      const other = slots[j];
      const oStart = timeToMinutes(other.startTime);
      const oEnd = timeToMinutes(other.endTime);
      if (oEnd <= oStart) continue;

      if (start < oEnd && oStart < end) {
        slotErrors[current.id] = 'Overlaps with another time slot.';
        break;
      }
    }
  }

  if (Object.keys(slotErrors).length > 0) {
    dayError = Object.values(slotErrors)[0];
  }

  return { slotErrors, dayError };
}

export function validateAvailabilityConfig(config) {
  const dayErrors = {};
  let totalSlots = 0;

  for (const day of WEEKDAY_KEYS) {
    const slots = config.weeklyHours?.[day] || [];
    totalSlots += slots.length;
    const { slotErrors, dayError } = validateDaySlots(slots);
    if (dayError || Object.keys(slotErrors).length > 0) {
      dayErrors[day] = { slotErrors, dayError };
    }
  }

  let scheduleError = '';
  if (totalSlots === 0) {
    scheduleError = 'Enable at least one day with available booking hours.';
  }

  const validBreaks = [0, 5, 10, 15, 30, 60];
  const validNotices = [1, 3, 6, 12, 24, 48];
  const validWindows = [7, 14, 30, 60, 90];

  let rulesError = '';
  if (
    !validBreaks.includes(Number(config.bookingRules?.breakBetweenCalls)) ||
    !validNotices.includes(Number(config.bookingRules?.noticeBeforeBooking)) ||
    !validWindows.includes(Number(config.bookingRules?.bookUpToDays))
  ) {
    rulesError = 'Please select valid booking rule options.';
  }

  const isValid =
    Object.keys(dayErrors).length === 0 && !scheduleError && !rulesError;

  return {
    isValid,
    dayErrors,
    scheduleError,
    rulesError,
  };
}

export function suggestNextSlot(existingSlots = []) {
  if (existingSlots.length === 0) {
    return { id: createSlotId(), startTime: '10:00', endTime: '18:00' };
  }

  const latestEnd = existingSlots.reduce(
    (max, s) => Math.max(max, timeToMinutes(s.endTime)),
    0
  );
  const start = Math.min(latestEnd + 60, 22 * 60);
  const end = Math.min(start + 180, 23 * 60 + 30);

  if (end <= start) {
    return { id: createSlotId(), startTime: '16:00', endTime: '19:00' };
  }
  return {
    id: createSlotId(),
    startTime: minutesToTime(start),
    endTime: minutesToTime(end),
  };
}

export function formatUnavailableBadge(entry) {
  const start = new Date(`${entry.startDate}T00:00:00`);
  const end = new Date(`${entry.endDate}T00:00:00`);

  const startMonth = start
    .toLocaleString('en-US', { month: 'short' })
    .toUpperCase();
  const endMonth = end
    .toLocaleString('en-US', { month: 'short' })
    .toUpperCase();
  const startDay = start.getDate();
  const endDay = end.getDate();

  if (entry.startDate === entry.endDate) {
    return { month: startMonth, days: `${startDay}` };
  }
  if (startMonth === endMonth && start.getFullYear() === end.getFullYear()) {
    return { month: startMonth, days: `${startDay}–${endDay}` };
  }
  return { month: `${startMonth}/${endMonth}`, days: `${startDay}–${endDay}` };
}
