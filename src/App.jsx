import {
  createBrowserRouter,
  Navigate,
  RouterProvider,
} from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import { BookingProvider } from './hooks/useBookings';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { LandingPage } from './pages/LandingPage';
import { AuthenticationPage } from './pages/AuthenticationPage';
import { EmailAuthPage } from './pages/EmailAuthPage';
import { PhoneAuthPage } from './pages/PhoneAuthPage';
import { OTPVerificationPage } from './pages/OTPVerificationPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { CheckInboxPage } from './pages/CheckInboxPage';
import { ProfileCompletionPage } from './pages/ProfileCompletionPage';
import { CropPhotoPage } from './pages/CropPhotoPage';
import { WebsitePreviewPage } from './pages/WebsitePreviewPage';
import { DashboardPage } from './pages/DashboardPage';
import { BookingsPage } from './pages/BookingsPage';
import { AvailabilityPage } from './pages/AvailabilityPage';
import { BookingConfigurePage } from './pages/BookingConfigurePage';
import { BookingAiSetupPage } from './pages/BookingAiSetupPage';
import { BookingPreviewPage } from './pages/BookingPreviewPage';
import { DashboardSectionPage } from './pages/DashboardSectionPage';

const router = createBrowserRouter([
  { path: '/', element: <LandingPage /> },
  {
    path: '/auth',
    element: (
      <ProtectedRoute requireGuest>
        <AuthenticationPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/auth/email',
    element: (
      <ProtectedRoute requireGuest>
        <EmailAuthPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/auth/phone',
    element: (
      <ProtectedRoute requireGuest>
        <PhoneAuthPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/auth/verify-otp',
    element: (
      <ProtectedRoute requireGuest requireOtpTarget>
        <OTPVerificationPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/auth/forgot-password',
    element: (
      <ProtectedRoute requireGuest>
        <ForgotPasswordPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/auth/check-inbox',
    element: (
      <ProtectedRoute requireGuest requireResetEmail>
        <CheckInboxPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/onboarding/profile',
    element: (
      <ProtectedRoute requireAuth>
        <ProfileCompletionPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/onboarding/crop-photo',
    element: (
      <ProtectedRoute requireAuth requirePendingCrop>
        <CropPhotoPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/onboarding/website-preview',
    element: (
      <ProtectedRoute requireAuth>
        <WebsitePreviewPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/dashboard',
    element: (
      <ProtectedRoute requireAuth>
        <DashboardPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/dashboard/bookings',
    element: (
      <ProtectedRoute requireAuth>
        <BookingsPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/dashboard/bookings/availability',
    element: (
      <ProtectedRoute requireAuth>
        <AvailabilityPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/dashboard/bookings/configure',
    element: (
      <ProtectedRoute requireAuth>
        <BookingConfigurePage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/dashboard/bookings/ai-setup',
    element: (
      <ProtectedRoute requireAuth>
        <BookingAiSetupPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/dashboard/bookings/preview',
    element: (
      <ProtectedRoute requireAuth>
        <BookingPreviewPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/book/:username',
    element: <BookingPreviewPage standalone />,
  },
  {
    path: '/dashboard/messages',
    element: (
      <ProtectedRoute requireAuth>
        <DashboardSectionPage
          title="Messages"
          subtitle="Direct conversations with fans and brand partners."
        />
      </ProtectedRoute>
    ),
  },
  {
    path: '/dashboard/analytics',
    element: (
      <ProtectedRoute requireAuth>
        <DashboardSectionPage
          title="Analytics"
          subtitle="Track page visits, booking conversions, and audience growth."
        />
      </ProtectedRoute>
    ),
  },
  {
    path: '/dashboard/brands',
    element: (
      <ProtectedRoute requireAuth>
        <DashboardSectionPage
          title="Brands & Work"
          subtitle="Review brand collaboration invitations and active campaigns."
        />
      </ProtectedRoute>
    ),
  },
  {
    path: '/dashboard/dm-automation',
    element: (
      <ProtectedRoute requireAuth>
        <DashboardSectionPage
          title="DM Automation"
          subtitle="Automate replies and share links when followers message you."
        />
      </ProtectedRoute>
    ),
  },
  {
    path: '/dashboard/scheduling',
    element: (
      <ProtectedRoute requireAuth>
        <DashboardSectionPage
          title="Scheduling Posts"
          subtitle="Plan and queue social posts across your connected channels."
        />
      </ProtectedRoute>
    ),
  },
  {
    path: '/dashboard/wallet',
    element: (
      <ProtectedRoute requireAuth>
        <DashboardSectionPage
          title="Wallet & Earnings"
          subtitle="View payouts, call earnings, and withdrawal methods."
        />
      </ProtectedRoute>
    ),
  },
  {
    path: '/dashboard/learn',
    element: (
      <ProtectedRoute requireAuth>
        <DashboardSectionPage
          title="Learn & Earn"
          subtitle="Creator playbooks, monetization guides, and platform tips."
        />
      </ProtectedRoute>
    ),
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);

export function App() {
  return (
    <AuthProvider>
      <BookingProvider>
        <RouterProvider router={router} />
      </BookingProvider>
    </AuthProvider>
  );
}

export default App;
