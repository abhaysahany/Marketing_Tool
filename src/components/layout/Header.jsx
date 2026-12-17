import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  LayoutGrid,
  LogOut,
  Menu,
  Plus,
  Search,
  Settings,
  Sparkles,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';

export default function Header({ onToggleSidebar }) {
  const { user, isAdmin, logout } = useAuth();
  const { settings } = useSettings();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const initials = (user?.name || 'U')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="app-header">
      <div className="header-left">
        <button
          type="button"
          className="header-menu-btn"
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar"
        >
          <Menu size={18} />
        </button>

        <div className="header-brand">
          {settings.logo_url ? (
            <img
              src={settings.logo_url}
              alt={settings.project_name || 'Logo'}
              style={{
                width: 28,
                height: 28,
                objectFit: 'contain',
                borderRadius: 6,
              }}
            />
          ) : (
            <span className="header-brand-icon">
              <Sparkles size={15} strokeWidth={2.2} />
            </span>
          )}
          <span>{settings.project_name || 'Marketing Suite'}</span>
        </div>

        <span className="header-divider" />

        <button
          type="button"
          className="header-cmd-trigger"
          onClick={() => navigate('/planner')}
          title="Quick jump"
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
            <Search size={13} />
            <span>Search tools &amp; campaigns...</span>
          </span>
          <span className="header-cmd-kbd">⌘K</span>
        </button>
      </div>

      <div className="header-right">
        <span className="header-badge">
          <span className="header-badge-dot" />
          <span>{user?.main_panel_user_id ? 'SSO Linked' : 'Active'}</span>
        </span>

        <button
          type="button"
          className="header-plus-btn"
          title="New Campaign or Plan"
          onClick={() => navigate('/planner')}
        >
          <Plus size={15} />
          <span>Create</span>
        </button>

        <button type="button" className="header-icon-btn" title="Notifications">
          <Bell size={16} />
          <span className="header-notif-dot" />
        </button>

        {isAdmin && (
          <button
            type="button"
            className="header-icon-btn"
            title="Project Settings"
            onClick={() => navigate('/admin/settings')}
          >
            <Settings size={16} />
          </button>
        )}

        <div className="header-user-wrap">
          <button
            type="button"
            className="header-avatar-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            title={user?.name || 'Account'}
          >
            <span className="header-avatar">{initials}</span>
            <span className="header-avatar-name">{user?.name || 'Account'}</span>
            <ChevronDown size={13} color="var(--text-muted)" />
          </button>

          {menuOpen && (
            <div className="header-dropdown">
              <div className="header-dropdown-info">
                <div className="header-dropdown-name">
                  <span>{user?.name}</span>
                  <span className="header-dropdown-role">{user?.role || 'Marketer'}</span>
                </div>
                <div className="header-dropdown-email">{user?.email}</div>
              </div>

              <button
                type="button"
                className="header-dropdown-item"
                onClick={() => {
                  setMenuOpen(false);
                  navigate('/dashboard');
                }}
              >
                <UserIcon size={15} />
                <span>Workspace Overview</span>
              </button>

              <button
                type="button"
                className="header-dropdown-item"
                onClick={() => {
                  setMenuOpen(false);
                  navigate('/planner');
                }}
              >
                <LayoutGrid size={15} />
                <span>Marketing Planner</span>
              </button>

              <div className="header-dropdown-sep" />

              <button
                type="button"
                className="header-dropdown-item danger"
                onClick={handleLogout}
              >
                <LogOut size={15} />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
