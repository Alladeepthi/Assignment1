import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronUp, LogOut, Palette, UserPen } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export function UserProfileMenu({ onNavigate }) {
  const navigate = useNavigate();
  const { state, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  const { profile, email, phone, countryCode } = state;
  const fullName =
    [profile?.firstName, profile?.lastName].filter(Boolean).join(' ') ||
    'Creator';
  const secondaryLine =
    email ||
    (profile?.username ? `@${profile.username}` : '') ||
    `${countryCode} ${phone}`.trim();
  const initials =
    [profile?.firstName?.[0], profile?.lastName?.[0]]
      .filter(Boolean)
      .join('')
      .toUpperCase() || 'C';

  useEffect(() => {
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const goTo = (path) => {
    setOpen(false);
    onNavigate?.();
    navigate(path);
  };

  const handleLogout = () => {
    setOpen(false);
    logout();
    navigate('/');
  };

  return (
    <div className="sidebar-profile" ref={menuRef}>
      {open && (
        <div className="sidebar-popover sidebar-popover--up" role="menu">
          <button
            type="button"
            className="sidebar-popover__item"
            role="menuitem"
            onClick={() => goTo('/onboarding/profile')}
          >
            <UserPen size={14} />
            <span>Edit Profile</span>
          </button>
          <button
            type="button"
            className="sidebar-popover__item"
            role="menuitem"
            onClick={() => goTo('/onboarding/website-preview')}
          >
            <Palette size={14} />
            <span>Website Design</span>
          </button>
          <div className="sidebar-popover__divider" />
          <button
            type="button"
            className="sidebar-popover__item sidebar-popover__item--danger"
            role="menuitem"
            onClick={handleLogout}
          >
            <LogOut size={14} />
            <span>Sign Out</span>
          </button>
        </div>
      )}

      <button
        type="button"
        className="sidebar-profile__btn"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((prev) => !prev)}
      >
        {profile?.avatarUrl ? (
          <img
            src={profile.avatarUrl}
            alt={fullName}
            className="sidebar-avatar-md"
          />
        ) : (
          <span className="sidebar-avatar-md sidebar-avatar-md--initials">
            {initials}
          </span>
        )}

        <div className="sidebar-profile__meta">
          <div className="sidebar-profile__name">{fullName}</div>
          <div className="sidebar-profile__sub">{secondaryLine}</div>
        </div>

        <ChevronUp size={15} className="sidebar-profile__chevron" />
      </button>
    </div>
  );
}
