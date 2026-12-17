import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  bookingService,
  DEFAULT_BOOKING_STATE,
  loadBookingState,
  saveBookingState,
} from '../services/bookingService';
import { formatOffsetBadge, formatOffsetDateLabel } from '../utils/availabilityUtils';
import { useAuth } from './useAuth';

const BookingContext = createContext(null);

export function BookingProvider({ children }) {
  const { state: authState, sessionVerified } = useAuth();
  const [bookingState, setBookingState] = useState(() => loadBookingState());

  useEffect(() => {
    saveBookingState(bookingState);
  }, [bookingState]);

  useEffect(() => {
    if (!authState.token || !sessionVerified) return undefined;
    let active = true;

    bookingService
      .fetchRemoteState(authState.token)
      .then((res) => {
        if (!active || !res?.bookings) return;
        setBookingState((prev) => ({
          ...prev,
          ...res.bookings,
          settings: {
            ...prev.settings,
            ...(res.bookings.settings || {}),
          },
          aiBrandCalls: {
            ...prev.aiBrandCalls,
            ...(res.bookings.aiBrandCalls || {}),
          },
          availabilityConfig: res.bookings.availabilityConfig
            ? {
              ...prev.availabilityConfig,
              ...res.bookings.availabilityConfig,
            }
            : prev.availabilityConfig,
        }));
      })
      .catch(() => { });

    return () => {
      active = false;
    };
  }, [authState.token, sessionVerified]);

  const saveBookingSettings = useCallback(
    async (nextSettings) => {
      setBookingState((prev) => ({
        ...prev,
        hoursConfigured: true,
        settings: nextSettings,
      }));
      await bookingService
        .saveSettingsRemote(nextSettings, authState.token)
        .catch(() => { });
    },
    [authState.token]
  );

  const saveAiBrandCalls = useCallback(
    async (aiConfig) => {
      setBookingState((prev) => ({
        ...prev,
        aiConfigured: Boolean(aiConfig.enabled),
        aiSkipped: false,
        aiBrandCalls: aiConfig,
      }));
      await bookingService
        .saveAiSetupRemote({ ...aiConfig, skipped: false }, authState.token)
        .catch(() => { });
    },
    [authState.token]
  );

  const skipAiBrandCalls = useCallback(async () => {
    setBookingState((prev) => ({
      ...prev,
      aiSkipped: true,
    }));
    await bookingService
      .saveAiSetupRemote(
        { ...bookingState.aiBrandCalls, skipped: true },
        authState.token
      )
      .catch(() => { });
  }, [authState.token, bookingState.aiBrandCalls]);

  const saveAvailabilityConfig = useCallback(
    async (nextAvailabilityConfig) => {
      setBookingState((prev) => ({
        ...prev,
        hoursConfigured: true,
        availabilityConfig: nextAvailabilityConfig,
      }));
      await bookingService
        .saveAvailabilityRemote(nextAvailabilityConfig, authState.token)
        .catch(() => { });
    },
    [authState.token]
  );

  const resetBookings = useCallback(() => {
    setBookingState(DEFAULT_BOOKING_STATE);
  }, []);

  const createBookingRequest = useCallback(
    async (requestData) => {
      const localReq = {
        id: `req_${Date.now()}`,
        callerName: requestData.callerName || 'Guest Creator',
        callerHandle: requestData.callerHandle || '@guest',
        historyNote: 'First-time booking',
        callType: requestData.callType === 'voice' ? 'Voice' : 'Video',
        duration: Number(requestData.duration) || 30,
        dateLabel: requestData.dateLabel || formatOffsetDateLabel(1),
        timeLabel: requestData.timeLabel || '4:00 – 4:30 PM',
        price: Number(requestData.price) || 1500,
        respondIn: '48h',
        note: requestData.note || '',
        status: 'pending',
      };

      setBookingState((prev) => ({
        ...prev,
        hoursConfigured: true,
        requests: [localReq, ...(prev.requests || [])],
      }));

      await bookingService
        .createRequestRemote(requestData, authState.token)
        .catch(() => { });

      return localReq;
    },
    [authState.token]
  );

  const respondToBookingRequest = useCallback(
    async (requestId, action, declineDetails = null) => {
      let removedRequest = null;

      setBookingState((prev) => {
        const requests = prev.requests || [];
        const targetIndex = requests.findIndex((r) => r.id === requestId);
        if (targetIndex === -1) return prev;

        const target = requests[targetIndex];
        removedRequest = { ...target, originalIndex: targetIndex };

        const nextRequests = requests.filter((r) => r.id !== requestId);
        let nextUpcoming = prev.upcomingCalls || [];

        if (action === 'accept') {
          const fallbackBadge = formatOffsetBadge(1);
          const dateMatch = String(target.dateLabel || '').match(
            /^([A-Za-z]{3}).*?(\d{1,2})$/
          );
          nextUpcoming = [
            {
              id: `call_${Date.now()}`,
              callerName: target.callerName,
              callerHandle: target.callerHandle,
              callType: target.callType,
              duration: target.duration,
              timeRange: target.timeLabel,
              dateBadgeTop: dateMatch
                ? dateMatch[1].toUpperCase()
                : fallbackBadge.top,
              dateBadgeNum: dateMatch ? dateMatch[2] : fallbackBadge.num,
              isToday: false,
              price: target.price,
              timingState: 'scheduled',
              startsInLabel: 'Confirmed',
              note: target.note,
            },
            ...nextUpcoming,
          ];
        }

        return {
          ...prev,
          requests: nextRequests,
          upcomingCalls: nextUpcoming,
        };
      });

      await bookingService
        .respondRequestRemote(requestId, action, authState.token, declineDetails || {})
        .catch(() => { });

      return removedRequest;
    },
    [authState.token]
  );

  const restoreBookingRequest = useCallback(
    async (request) => {
      if (!request) return;
      const { originalIndex, ...cleanReq } = request;

      setBookingState((prev) => {
        const current = prev.requests || [];
        if (current.some((r) => r.id === cleanReq.id)) return prev;
        const next = [...current];
        const insertAt =
          typeof originalIndex === 'number'
            ? Math.min(originalIndex, next.length)
            : 0;
        next.splice(insertAt, 0, cleanReq);
        return { ...prev, requests: next };
      });

      await bookingService
        .restoreRequestRemote(cleanReq, authState.token)
        .catch(() => { });
    },
    [authState.token]
  );

  const cancelUpcomingCall = useCallback(
    async (callId) => {
      let snapshot = null;
      setBookingState((prev) => {
        snapshot = prev.upcomingCalls || [];
        return {
          ...prev,
          upcomingCalls: snapshot.filter((c) => c.id !== callId),
        };
      });

      await bookingService
        .cancelUpcomingRemote({ callId, all: false }, authState.token)
        .catch(() => { });

      return snapshot;
    },
    [authState.token]
  );

  const cancelAllUpcomingCalls = useCallback(async () => {
    let snapshot = null;
    setBookingState((prev) => {
      snapshot = prev.upcomingCalls || [];
      return {
        ...prev,
        upcomingCalls: [],
      };
    });

    await bookingService
      .cancelUpcomingRemote({ all: true }, authState.token)
      .catch(() => { });

    return snapshot;
  }, [authState.token]);

  const restoreUpcomingCalls = useCallback(
    async (calls) => {
      if (!Array.isArray(calls)) return;
      setBookingState((prev) => ({
        ...prev,
        upcomingCalls: calls,
      }));
      await bookingService
        .restoreUpcomingRemote(calls, authState.token)
        .catch(() => { });
    },
    [authState.token]
  );

  const setLiveCallMode = useCallback((mode) => {
    setBookingState((prev) => ({
      ...prev,
      liveCallMode: mode,
      notificationDismissed: false,
    }));
  }, []);

  const dismissCallNotification = useCallback(() => {
    setBookingState((prev) => ({
      ...prev,
      notificationDismissed: true,
    }));
  }, []);

  const completedStepsCount = useMemo(() => {
    let count = 0;
    if (bookingState.hoursConfigured) count += 1;
    if (bookingState.aiConfigured) count += 1;
    return count;
  }, [bookingState.hoursConfigured, bookingState.aiConfigured]);

  const value = useMemo(
    () => ({
      bookingState,
      completedStepsCount,
      saveBookingSettings,
      saveAvailabilityConfig,
      saveAiBrandCalls,
      skipAiBrandCalls,
      createBookingRequest,
      respondToBookingRequest,
      restoreBookingRequest,
      cancelUpcomingCall,
      cancelAllUpcomingCalls,
      restoreUpcomingCalls,
      setLiveCallMode,
      dismissCallNotification,
      resetBookings,
    }),
    [
      bookingState,
      completedStepsCount,
      saveBookingSettings,
      saveAvailabilityConfig,
      saveAiBrandCalls,
      skipAiBrandCalls,
      createBookingRequest,
      respondToBookingRequest,
      restoreBookingRequest,
      cancelUpcomingCall,
      cancelAllUpcomingCalls,
      restoreUpcomingCalls,
      setLiveCallMode,
      dismissCallNotification,
      resetBookings,
    ]
  );

  return (
    <BookingContext.Provider value={value}>{children}</BookingContext.Provider>
  );
}

export function useBookings() {
  const ctx = useContext(BookingContext);
  if (!ctx) {
    throw new Error('useBookings must be used inside BookingProvider');
  }
  return ctx;
}
