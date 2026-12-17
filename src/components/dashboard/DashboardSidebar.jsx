import { X } from 'lucide-react';
import { BrandLogo } from '../common/Header';
import { WebsiteSelector } from './WebsiteSelector';
import { SidebarNavigation } from './SidebarNavigation';
import { UserProfileMenu } from './UserProfileMenu';

export function DashboardSidebar({ mobileOpen = false, onClose }) {
  return (
    <>
      {mobileOpen && (
        <div
          className="dashboard-sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`dashboard-sidebar ${
          mobileOpen ? 'dashboard-sidebar--open' : ''
        }`.trim()}
        aria-label="Sidebar"
      >
        <div className="dashboard-sidebar__top">
          <div className="dashboard-sidebar__brand-row">
            <BrandLogo to="/dashboard" />
            <button
              type="button"
              className="dashboard-sidebar__close"
              onClick={onClose}
              aria-label="Close navigation menu"
            >
              <X size={18} />
            </button>
          </div>

          <WebsiteSelector onNavigate={onClose} />
          <SidebarNavigation onNavigate={onClose} />
        </div>

        <UserProfileMenu onNavigate={onClose} />
      </aside>
    </>
  );
}
