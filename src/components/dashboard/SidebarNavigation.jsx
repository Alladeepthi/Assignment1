import { NavLink, useLocation } from 'react-router-dom';
import {
  BarChart3,
  Bot,
  Briefcase,
  Calendar,
  CalendarClock,
  GraduationCap,
  Home,
  MessageSquare,
  Wallet,
} from 'lucide-react';

const NAV_SECTIONS = [
  {
    label: 'OVERVIEW',
    items: [
      { to: '/dashboard', label: 'Home', icon: Home, exact: true },
      { to: '/dashboard/bookings', label: 'Bookings', icon: Calendar },
      { to: '/dashboard/messages', label: 'Messages', icon: MessageSquare },
      { to: '/dashboard/analytics', label: 'Analytics', icon: BarChart3 },
    ],
  },
  {
    label: 'MAIN',
    items: [
      {
        to: '/dashboard/brands',
        label: 'Brands & Work',
        icon: Briefcase,
        badge: '2',
      },
      {
        to: '/dashboard/dm-automation',
        label: 'DM Automation',
        icon: Bot,
      },
      {
        to: '/dashboard/scheduling',
        label: 'Scheduling Posts',
        icon: CalendarClock,
      },
    ],
  },
  {
    label: 'MORE',
    items: [
      {
        to: '/dashboard/wallet',
        label: 'Wallet & Earnings',
        icon: Wallet,
      },
      {
        to: '/dashboard/learn',
        label: 'Learn & Earn',
        icon: GraduationCap,
      },
    ],
  },
];

export function SidebarNavigation({ onNavigate }) {
  const location = useLocation();

  const isItemActive = (item) => {
    if (item.exact) {
      return location.pathname === item.to;
    }
    return (
      location.pathname === item.to ||
      location.pathname.startsWith(`${item.to}/`)
    );
  };

  return (
    <nav className="sidebar-nav" aria-label="Dashboard Navigation">
      {NAV_SECTIONS.map((section) => (
        <div key={section.label} className="sidebar-nav__group">
          <div className="sidebar-section-label">{section.label}</div>
          <ul className="sidebar-nav__list">
            {section.items.map((item) => {
              const Icon = item.icon;
              const active = isItemActive(item);
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    onClick={onNavigate}
                    className={`sidebar-nav__link ${
                      active ? 'sidebar-nav__link--active' : ''
                    }`.trim()}
                  >
                    <Icon size={16} strokeWidth={1.9} className="sidebar-nav__icon" />
                    <span className="sidebar-nav__text">{item.label}</span>
                    {item.badge && (
                      <span className="sidebar-nav__badge">{item.badge}</span>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
