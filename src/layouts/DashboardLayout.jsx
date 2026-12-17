import { useState } from 'react';
import { Menu } from 'lucide-react';
import { BrandLogo } from '../components/common/Header';
import { DashboardSidebar } from '../components/dashboard/DashboardSidebar';
import { UpcomingCallNotification } from '../components/bookings/UpcomingCallNotification';

export function DashboardLayout({ children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="dashboard-app">
      <DashboardSidebar
        mobileOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <div className="dashboard-content-col">
        <header className="dashboard-mobile-bar">
          <BrandLogo to="/dashboard" />
          <button
            type="button"
            className="dashboard-mobile-bar__menu"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
          >
            <Menu size={20} />
          </button>
        </header>

        <main className="dashboard-workspace">{children}</main>
      </div>

      <UpcomingCallNotification />
    </div>
  );
}
