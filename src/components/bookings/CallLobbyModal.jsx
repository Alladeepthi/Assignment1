import { useEffect, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  PhoneOff,
  Video,
  VideoOff,
  X,
} from 'lucide-react';
import { PrimaryButton } from '../common/PrimaryButton';
import { SecondaryButton } from '../common/SecondaryButton';

function getInitials(name) {
  return (
    String(name || '')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0])
      .join('')
      .toUpperCase() || 'C'
  );
}

function formatCallDuration(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function CallLobbyModal({ call, initialJoined = false, onClose }) {
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [joined, setJoined] = useState(initialJoined);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [mediaStatus, setMediaStatus] = useState('checking'); // 'checking' | 'ready' | 'fallback'

  const videoRef = useRef(null);
  const streamRef = useRef(null);

  useEffect(() => {
    setJoined(initialJoined);
    setElapsedSeconds(0);
  }, [call?.id, initialJoined]);

  useEffect(() => {
    if (!call || !joined) return undefined;
    const timer = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [call, joined]);

  useEffect(() => {
    if (!call) return undefined;
    let cancelled = false;

    const stopStream = () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };

    const startMedia = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setMediaStatus('fallback');
        return;
      }

      setMediaStatus('checking');
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setMediaStatus('ready');
      } catch {
        if (!cancelled) {
          setMediaStatus('fallback');
        }
      }
    };

    startMedia();

    return () => {
      cancelled = true;
      stopStream();
    };
  }, [call]);

  useEffect(() => {
    const stream = streamRef.current;
    if (!stream) return;
    stream.getAudioTracks().forEach((track) => {
      track.enabled = micOn;
    });
    stream.getVideoTracks().forEach((track) => {
      track.enabled = camOn;
    });
    if (videoRef.current && camOn && videoRef.current.srcObject !== stream) {
      videoRef.current.srcObject = stream;
    }
  }, [micOn, camOn, joined]);

  if (!call) return null;

  const isVideoCall = call.callType !== 'Voice';

  const handleClose = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    onClose();
  };

  return (
    <div
      className="modal-backdrop call-lobby-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={joined ? 'Live call' : 'Call lobby'}
    >
      <div className={`lobby-modal ${joined ? 'lobby-modal--live' : ''}`.trim()}>
        <button
          type="button"
          className="confirm-modal__close"
          onClick={handleClose}
          aria-label="Close call"
        >
          <X size={16} />
        </button>

        <div className="lobby-modal__header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {joined && (
              <span className="call-status-pill call-status-pill--live">
                <span className="call-status-dot" />
                <span>LIVE · {formatCallDuration(elapsedSeconds)}</span>
              </span>
            )}
            <h2 className="heading-md">
              {joined
                ? `${call.callType} Call with ${call.callerName}`
                : `Lobby · ${call.callerName}`}
            </h2>
          </div>
          <p className="text-subtitle" style={{ marginTop: '4px' }}>
            {call.callType} · {call.duration} min ·{' '}
            {joined
              ? 'Connected in your Creators.app room'
              : 'Check your camera and mic before joining.'}
          </p>
        </div>

        {joined ? (
          <div className="live-call-stage">
            <div className="live-call-remote">
              <div className="live-call-remote__avatar">
                {getInitials(call.callerName)}
              </div>
              <div className="live-call-remote__name">{call.callerName}</div>
              <div className="live-call-remote__status">
                {call.callerHandle || 'Participant'} · Audio connected
              </div>
            </div>

            {isVideoCall && (
              <div className="live-call-self-pip">
                {camOn && mediaStatus === 'ready' ? (
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    className="lobby-video-feed lobby-video-feed--pip"
                  />
                ) : (
                  <div className="live-call-self-pip__off">
                    {camOn ? 'Camera ready' : 'Cam off'}
                  </div>
                )}
                <span className="live-call-self-pip__label">You</span>
              </div>
            )}

            <div className="live-call-controls">
              <button
                type="button"
                className={`lobby-device-btn ${
                  !micOn ? 'lobby-device-btn--off' : ''
                }`.trim()}
                onClick={() => setMicOn((v) => !v)}
              >
                {micOn ? <Mic size={15} /> : <MicOff size={15} />}
                <span>{micOn ? 'Mute' : 'Unmute'}</span>
              </button>

              {isVideoCall && (
                <button
                  type="button"
                  className={`lobby-device-btn ${
                    !camOn ? 'lobby-device-btn--off' : ''
                  }`.trim()}
                  onClick={() => setCamOn((v) => !v)}
                >
                  {camOn ? <Video size={15} /> : <VideoOff size={15} />}
                  <span>{camOn ? 'Stop video' : 'Start video'}</span>
                </button>
              )}

              <button
                type="button"
                className="lobby-end-btn"
                onClick={handleClose}
              >
                <PhoneOff size={15} />
                <span>End call</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="lobby-preview-box">
              {isVideoCall && camOn && mediaStatus === 'ready' ? (
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  className="lobby-video-feed"
                />
              ) : (
                <div className="lobby-preview-box__avatar">
                  {!isVideoCall
                    ? 'Voice call ready — mic check active'
                    : !camOn
                    ? 'Camera turned off'
                    : mediaStatus === 'checking'
                    ? 'Starting camera preview...'
                    : 'Camera preview simulated (no webcam detected)'}
                </div>
              )}

              <div className="lobby-device-controls">
                <button
                  type="button"
                  className={`lobby-device-btn ${
                    !micOn ? 'lobby-device-btn--off' : ''
                  }`.trim()}
                  onClick={() => setMicOn((v) => !v)}
                >
                  {micOn ? <Mic size={15} /> : <MicOff size={15} />}
                  <span>{micOn ? 'Mic on' : 'Mic muted'}</span>
                </button>

                {isVideoCall && (
                  <button
                    type="button"
                    className={`lobby-device-btn ${
                      !camOn ? 'lobby-device-btn--off' : ''
                    }`.trim()}
                    onClick={() => setCamOn((v) => !v)}
                  >
                    {camOn ? <Video size={15} /> : <VideoOff size={15} />}
                    <span>{camOn ? 'Cam on' : 'Cam off'}</span>
                  </button>
                )}
              </div>
            </div>

            <div className="confirm-modal__actions" style={{ marginTop: '14px' }}>
              <SecondaryButton type="button" onClick={handleClose}>
                Close
              </SecondaryButton>
              <PrimaryButton type="button" onClick={() => setJoined(true)}>
                Join call
              </PrimaryButton>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
