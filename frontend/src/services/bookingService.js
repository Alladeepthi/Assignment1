import { resolveApiBase } from '../utils/apiBase';
import {
  DEFAULT_AVAILABILITY_CONFIG,
  formatOffsetBadge,
  formatOffsetDateLabel,
  getDynamicUpcomingWindow,
} from '../utils/availabilityUtils';

const BOOKING_STORAGE_KEY = 'creators_app_bookings_v3';
const API_BASE = resolveApiBase();

const todayBadge = formatOffsetBadge(0);
const upcomingTwoBadge = formatOffsetBadge(2);
const upcomingFiveBadge = formatOffsetBadge(5);
const todaySlot = getDynamicUpcomingWindow(8, 30);

export const SAMPLE_BOOKING_REQUESTS = [
  {
    id: 'req_priya_1',
    callerName: 'Priya Sharma',
    callerHandle: '@priya.wellness',
    historyNote: 'First-time booking',
    callType: 'Video',
    duration: 30,
    dateLabel: formatOffsetDateLabel(1),
    timeLabel: '4:00 – 4:30 PM',
    price: 1500,
    respondIn: '22h',
    conflictNote: '1 other request for this time · the first one you accept gets the slot',
    note: 'Looking for feedback on launching my wellness newsletter and creator monetization.',
    status: 'pending',
  },
  {
    id: 'req_rohan_2',
    callerName: 'Rohan Mehta',
    callerHandle: '@rohan.lifts',
    historyNote: 'Booked 2 calls before',
    callType: 'Voice',
    duration: 15,
    dateLabel: formatOffsetDateLabel(2),
    timeLabel: '11:00 – 11:15 AM',
    price: 800,
    respondIn: '40h',
    note: 'Quick check-in on sponsor pricing for fitness reels.',
    status: 'pending',
  },
];

export const SAMPLE_UPCOMING_CALLS = [
  {
    id: 'call_kabir_1',
    callerName: 'Kabir Singh',
    callerHandle: '@kabir.builds',
    callType: 'Video',
    duration: 30,
    startTimeLabel: todaySlot.startLabel,
    opensAtLabel: todaySlot.opensAtLabel,
    timeRange: todaySlot.rangeLabel,
    dateBadgeTop: todayBadge.top,
    dateBadgeNum: todayBadge.num,
    isToday: true,
    price: 1500,
    timingState: 'join_window', // 'scheduled' | 'join_window' | 'live'
    note: 'Portfolio walkthrough and creator collab strategy.',
  },
  {
    id: 'call_ananya_2',
    callerName: 'Ananya Rao',
    callerHandle: '@ananya.studio',
    callType: 'Voice',
    duration: 15,
    timeRange: '6:00 – 6:15 PM',
    dateBadgeTop: upcomingTwoBadge.top,
    dateBadgeNum: upcomingTwoBadge.num,
    isToday: false,
    price: 800,
    timingState: 'scheduled',
    startsInLabel: 'In 2 days',
    note: 'Discussing design feedback for brand pitch deck.',
  },
  {
    id: 'call_meera_3',
    callerName: 'Meera Iyer',
    callerHandle: '@meera.creates',
    callType: 'Video',
    duration: 30,
    timeRange: '12:00 – 12:30 PM',
    dateBadgeTop: upcomingFiveBadge.top,
    dateBadgeNum: upcomingFiveBadge.num,
    isToday: false,
    price: 1500,
    timingState: 'scheduled',
    startsInLabel: 'In 5 days',
    note: '1:1 creator growth audit.',
  },
];

export const SAMPLE_PAST_CALLS = [
  {
    id: 'past_1',
    callerName: 'Zomato Brand Team',
    callerHandle: '@zomato',
    callType: 'Video',
    duration: 30,
    dateLabel: `${formatOffsetDateLabel(-3)} · 3:00 PM`,
    price: 2800,
    status: 'Completed',
  },
  {
    id: 'past_2',
    callerName: 'Lenskart Partnerships',
    callerHandle: '@lenskart',
    callType: 'Voice',
    duration: 15,
    dateLabel: `${formatOffsetDateLabel(-6)} · 11:30 AM`,
    price: 999,
    status: 'Completed',
  },
];

export const DEFAULT_BOOKING_STATE = {
  hoursConfigured: false,
  aiConfigured: false,
  aiSkipped: false,
  requests: structuredClone(SAMPLE_BOOKING_REQUESTS),
  upcomingCalls: structuredClone(SAMPLE_UPCOMING_CALLS),
  pastCalls: structuredClone(SAMPLE_PAST_CALLS),
  liveCallMode: 'live', // 'scheduled' | 'join_window' | 'live'
  notificationDismissed: false,
  availabilityConfig: structuredClone(DEFAULT_AVAILABILITY_CONFIG),
  settings: {
    callTypes: {
      video: true,
      voice: true,
    },
    durations: [15, 30, 60],
    prices: {
      video_15: 799,
      video_30: 1500,
      video_60: 2800,
      voice_15: 499,
      voice_30: 999,
      voice_60: 1800,
    },
    availability: {
      days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
      startTime: '10:00',
      endTime: '18:00',
      timezone: 'Asia/Kolkata',
    },
    rules: {
      minNoticeHours: 24,
      bufferMinutes: 15,
      requireApproval: true,
    },
  },
  aiBrandCalls: {
    enabled: false,
    introMessage:
      "Hi! I'm assisting with brand partnership inquiries. Let's cover your campaign goals, budget, and timeline.",
    askBudget: true,
    budgetPrompt: 'What is the target budget range for this collaboration?',
    askTimeline: true,
    timelinePrompt: 'When are you looking to launch and receive deliverables?',
    summaryPreference: 'email_and_dashboard',
  },
};

export function loadBookingState() {
  try {
    const raw = localStorage.getItem(BOOKING_STORAGE_KEY);
    if (!raw) return DEFAULT_BOOKING_STATE;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_BOOKING_STATE,
      ...parsed,
      settings: {
        ...DEFAULT_BOOKING_STATE.settings,
        ...(parsed.settings || {}),
        callTypes: {
          ...DEFAULT_BOOKING_STATE.settings.callTypes,
          ...(parsed.settings?.callTypes || {}),
        },
        prices: {
          ...DEFAULT_BOOKING_STATE.settings.prices,
          ...(parsed.settings?.prices || {}),
        },
        availability: {
          ...DEFAULT_BOOKING_STATE.settings.availability,
          ...(parsed.settings?.availability || {}),
        },
        rules: {
          ...DEFAULT_BOOKING_STATE.settings.rules,
          ...(parsed.settings?.rules || {}),
        },
      },
      aiBrandCalls: {
        ...DEFAULT_BOOKING_STATE.aiBrandCalls,
        ...(parsed.aiBrandCalls || {}),
      },
      availabilityConfig: {
        ...DEFAULT_AVAILABILITY_CONFIG,
        ...(parsed.availabilityConfig || {}),
        weeklyHours: {
          ...DEFAULT_AVAILABILITY_CONFIG.weeklyHours,
          ...(parsed.availabilityConfig?.weeklyHours || {}),
        },
        bookingRules: {
          ...DEFAULT_AVAILABILITY_CONFIG.bookingRules,
          ...(parsed.availabilityConfig?.bookingRules || {}),
        },
        barterEligibility: {
          ...DEFAULT_AVAILABILITY_CONFIG.barterEligibility,
          ...(parsed.availabilityConfig?.barterEligibility || {}),
        },
      },
    };
  } catch {
    return DEFAULT_BOOKING_STATE;
  }
}

export function saveBookingState(state) {
  try {
    localStorage.setItem(BOOKING_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

async function bookingRequest(path, { method = 'GET', body, token } = {}) {
  if (!token) return null;
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) return null;
  return response.json().catch(() => null);
}

export const bookingService = {
  fetchRemoteState(token) {
    return bookingRequest('/bookings/state', { method: 'GET', token });
  },
  saveSettingsRemote(settings, token) {
    return bookingRequest('/bookings/settings', {
      method: 'PUT',
      body: settings,
      token,
    });
  },
  saveAiSetupRemote(aiData, token) {
    return bookingRequest('/bookings/ai-setup', {
      method: 'PUT',
      body: aiData,
      token,
    });
  },
  saveAvailabilityRemote(availabilityConfig, token) {
    return bookingRequest('/bookings/availability', {
      method: 'PUT',
      body: availabilityConfig,
      token,
    });
  },
  createRequestRemote(requestData, token) {
    return bookingRequest('/bookings/requests', {
      method: 'POST',
      body: requestData,
      token,
    });
  },
  respondRequestRemote(requestId, action, token, metadata = {}) {
    return bookingRequest(`/bookings/requests/${requestId}`, {
      method: 'PATCH',
      body: { action, ...metadata },
      token,
    });
  },
  restoreRequestRemote(request, token) {
    return bookingRequest('/bookings/requests/restore', {
      method: 'POST',
      body: { request },
      token,
    });
  },
  cancelUpcomingRemote({ callId, all = false }, token) {
    return bookingRequest('/bookings/upcoming/cancel', {
      method: 'POST',
      body: { callId, all },
      token,
    });
  },
  restoreUpcomingRemote(calls, token) {
    return bookingRequest('/bookings/upcoming/restore', {
      method: 'POST',
      body: { calls },
      token,
    });
  },
};
