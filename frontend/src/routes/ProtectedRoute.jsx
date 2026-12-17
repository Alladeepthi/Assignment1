import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export function ProtectedRoute({
  children,
  requireAuth = false,
  requireGuest = false,
  requireOtpTarget = false,
  requirePendingCrop = false,
  requireResetEmail = false,
}) {
  const { state, sessionVerified } = useAuth();

  if (requireGuest && state.isAuthenticated && sessionVerified) {
    return (
      <Navigate
        to={state.onboardingComplete ? '/dashboard' : '/onboarding/profile'}
        replace
      />
    );
  }

  if (requireAuth && !state.isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }

  if (requireOtpTarget && !state.otpTarget?.value) {
    return <Navigate to="/auth/phone" replace />;
  }

  if (requirePendingCrop && !state.pendingCropImage) {
    return <Navigate to="/onboarding/profile" replace />;
  }

  if (requireResetEmail && !state.resetEmail) {
    return <Navigate to="/auth/forgot-password" replace />;
  }

  return children;
}

