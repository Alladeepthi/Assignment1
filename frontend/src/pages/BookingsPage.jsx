import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, ChevronRight } from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { PageHeader } from '../components/dashboard/PageHeader';
import { BookingHero } from '../components/bookings/BookingHero';
import { BookingSetupProgress } from '../components/bookings/BookingSetupProgress';
import { BookingStatsRow } from '../components/bookings/BookingStatsRow';
import { BookingRequestList } from '../components/bookings/BookingRequestList';
import { UpcomingCallsList } from '../components/bookings/UpcomingCallsList';
import { NextCallSpotlightCard } from '../components/bookings/NextCallSpotlightCard';
import { CallDetailsDrawer } from '../components/bookings/CallDetailsDrawer';
import { PastCallsDrawer } from '../components/bookings/PastCallsDrawer';
import { CallLobbyModal } from '../components/bookings/CallLobbyModal';
import { DeclineRequestModal } from '../components/bookings/DeclineRequestModal';
import { CancelAllCallsModal } from '../components/bookings/CancelAllCallsModal';
import { AvailabilityToast } from '../components/availability/AvailabilityToast';
import { useBookings } from '../hooks/useBookings';

export function BookingsPage() {
  const navigate = useNavigate();
  const {
    bookingState,
    completedStepsCount,
    respondToBookingRequest,
    restoreBookingRequest,
    cancelUpcomingCall,
    cancelAllUpcomingCalls,
    restoreUpcomingCalls,
    setLiveCallMode,
  } = useBookings();

  const [detailState, setDetailState] = useState(null);
  const [declineTarget, setDeclineTarget] = useState(null);
  const [cancelAllOpen, setCancelAllOpen] = useState(false);
  const [cancellingAll, setCancellingAll] = useState(false);
  const [pastCallsOpen, setPastCallsOpen] = useState(false);
  const [lobbyState, setLobbyState] = useState(null); // { call, initialJoined }
  const [toast, setToast] = useState(null); // { message, actionLabel?, onAction? }
  const timerRef = useRef(null);

  const showToast = useCallback((nextToast) => {
    setToast(nextToast);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setToast(null), 5000);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleAccept = async (requestId) => {
    await respondToBookingRequest(requestId, 'accept');
    showToast({ message: 'Request accepted · Added to Upcoming calls' });
  };

  const handleOpenDecline = (requestId) => {
    const found = (bookingState.requests || []).find((r) => r.id === requestId);
    if (found) setDeclineTarget(found);
  };

  const handleConfirmDecline = async (request, declineMeta) => {
    const removed = await respondToBookingRequest(
      request.id,
      'decline',
      declineMeta
    );
    setDeclineTarget(null);
    const firstName = request.callerName.split(' ')[0];
    showToast({
      message: `Request declined · ${firstName} is refunded ₹${Number(
        request.price
      ).toLocaleString('en-IN')}`,
      actionLabel: 'Undo',
      onAction: async () => {
        setToast(null);
        await restoreBookingRequest(removed);
      },
    });
  };

  const handleCancelSingleCall = async (call) => {
    const snapshot = await cancelUpcomingCall(call.id);
    const firstName = call.callerName.split(' ')[0];
    showToast({
      message: `Call with ${firstName} cancelled · Refunded ₹${Number(
        call.price
      ).toLocaleString('en-IN')}`,
      actionLabel: 'Undo',
      onAction: async () => {
        setToast(null);
        await restoreUpcomingCalls(snapshot);
      },
    });
  };

  const handleConfirmCancelAll = async () => {
    setCancellingAll(true);
    try {
      const snapshot = await cancelAllUpcomingCalls();
      setCancelAllOpen(false);
      showToast({
        message: 'All upcoming calls cancelled · Refunds issued',
        actionLabel: 'Undo',
        onAction: async () => {
          setToast(null);
          await restoreUpcomingCalls(snapshot);
        },
      });
    } finally {
      setCancellingAll(false);
    }
  };

  if (!bookingState.hoursConfigured) {
    return (
      <DashboardLayout>
        <div className="bookings-page">
          <PageHeader
            title="Bookings"
            subtitle="Get booked for 1:1 calls by fans and brands."
          />

          <BookingHero
            isConfigured={false}
            onSetupBookings={() => navigate('/dashboard/bookings/availability')}
          />

          <BookingSetupProgress
            bookingState={bookingState}
            completedStepsCount={completedStepsCount}
            onConfigureHours={() => navigate('/dashboard/bookings/availability')}
            onPreviewBookingPage={() => navigate('/dashboard/bookings/preview')}
            onConfigureAi={() => navigate('/dashboard/bookings/ai-setup')}
          />
        </div>
      </DashboardLayout>
    );
  }

  const requests = bookingState.requests || [];
  const upcomingCalls = bookingState.upcomingCalls || [];
  const nextCall =
    upcomingCalls.find((c) => c.isToday) || upcomingCalls[0] || null;

  return (
    <DashboardLayout>
      <div className="bookings-page">
        <PageHeader
          title="Bookings"
          subtitle="Manage 1:1 call requests from fans and brands, and your upcoming calls."
          rightSlot={
            <button
              type="button"
              className="manage-avail-btn"
              onClick={() => navigate('/dashboard/bookings/availability')}
            >
              <Calendar size={14} />
              <span>Manage availability &amp; Pricing</span>
            </button>
          }
        />

        <BookingStatsRow />

        <div className="bookings-active-grid">
          <div className="bookings-active-left">
            <div className="past-calls-bar">
              <button
                type="button"
                className="past-calls-link"
                onClick={() => setPastCallsOpen(true)}
              >
                <span>Past calls</span>
                <ChevronRight size={14} />
              </button>
            </div>

            <BookingRequestList
              requests={requests}
              onAccept={handleAccept}
              onDecline={handleOpenDecline}
              onViewDetails={(item) =>
                setDetailState({ item, kind: 'request' })
              }
            />

            <UpcomingCallsList
              calls={upcomingCalls}
              liveCallMode={bookingState.liveCallMode}
              onJoinCall={(call, initialJoined = false) =>
                setLobbyState({ call, initialJoined })
              }
              onViewDetails={(item) =>
                setDetailState({ item, kind: 'upcoming' })
              }
              onCancelCall={handleCancelSingleCall}
              onCancelAllCalls={() => setCancelAllOpen(true)}
            />
          </div>

          <NextCallSpotlightCard
            nextCall={nextCall}
            requestsCount={requests.length}
            upcomingCount={upcomingCalls.length}
            liveCallMode={bookingState.liveCallMode}
            onChangeMode={setLiveCallMode}
            onJoinCall={(call, initialJoined = false) =>
              setLobbyState({ call, initialJoined })
            }
            onViewAiLogs={() => navigate('/dashboard/bookings/ai-setup')}
          />
        </div>
      </div>

      <CallDetailsDrawer
        item={detailState?.item}
        kind={detailState?.kind}
        onClose={() => setDetailState(null)}
        onAccept={handleAccept}
        onDecline={handleOpenDecline}
        onJoin={(call) => setLobbyState({ call, initialJoined: false })}
      />

      <DeclineRequestModal
        request={declineTarget}
        onClose={() => setDeclineTarget(null)}
        onConfirmDecline={handleConfirmDecline}
      />

      <CancelAllCallsModal
        isOpen={cancelAllOpen}
        callsCount={upcomingCalls.length}
        onClose={() => setCancelAllOpen(false)}
        onConfirm={handleConfirmCancelAll}
        submitting={cancellingAll}
      />

      <PastCallsDrawer
        isOpen={pastCallsOpen}
        pastCalls={bookingState.pastCalls || []}
        onClose={() => setPastCallsOpen(false)}
      />

      <CallLobbyModal
        call={lobbyState?.call}
        initialJoined={Boolean(lobbyState?.initialJoined)}
        onClose={() => setLobbyState(null)}
      />
      <AvailabilityToast
        message={toast?.message}
        actionLabel={toast?.actionLabel}
        onAction={toast?.onAction}
      />
    </DashboardLayout>
  );
}
