
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Activity,
  LayoutDashboard,
  Server,
  AlertTriangle,
  ChartNoAxesCombined,
  LogOut,
  RadioTower,
  Menu,
  X,
  Command,
  Bell,
  Search
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import { useEffect, useState } from 'react';
import api from '../services/api';

const links = [
  ['Overview', '/dashboard', LayoutDashboard],
  ['Incidents', '/incidents', AlertTriangle],
  ['Services', '/services', Server],
  ['Analytics', '/analytics', ChartNoAxesCombined],
  ['Operations', '/operations', Activity],
  ['Global Search', '/search', Search]
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);

  const leave = () => {
    logout();
    navigate('/login');
  };

  useEffect(() => {
    let active = true;

    const loadUnread = async () => {
      try {
        const response = await api.get('/notifications');
        if (active) {
          setUnread(response.data.unreadCount || 0);
        }
      } catch {
        if (active) setUnread(0);
      }
    };

    loadUnread();

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><RadioTower size={21} /></div>
          <div>
            <b>OpsPilot</b>
            <small>RELIABILITY CLOUD</small>
          </div>
          <button className="mobile-close icon-button" onClick={() => setOpen(false)}>
            <X size={18} />
          </button>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <div className="workspace">
          <div className="workspace-avatar">P</div>
          <div>
            <b>Platform Engineering</b>
            <small>Demo environment</small>
          </div>
          <span className="online-dot" />
        </div>

        <nav>
          {links.map(([label, to, Icon]) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setOpen(false)}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} />
              {label}
              {label === 'Incidents' && <span className="nav-live">LIVE</span>}
              {label === 'Operations' && unread > 0 && (
                <span className="nav-live">{unread > 99 ? '99+' : unread}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <div className="note-icon"><Command size={16} /></div>
            <div>
              <b>OpsPilot Simulator</b>
              <p>Telemetry is simulated for this assessment.</p>
            </div>
          </div>

          <div className="profile">
            <div className="avatar">
              {user?.name?.[0]?.toUpperCase() || 'E'}
            </div>
            <div className="profile-text">
              <b>{user?.name || 'Engineer'}</b>
              <small>{user?.role || 'engineer'}</small>
            </div>
            <button className="icon-button" title="Sign out" onClick={leave}>
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>

      {open && <div className="scrim" onClick={() => setOpen(false)} />}

      <main className="main-area">
        <header className="topbar">
          <button className="icon-button mobile-menu" onClick={() => setOpen(true)}>
            <Menu size={20} />
          </button>

          <div className="crumb">
            <span>Workspace</span>
            <b>/</b>
            <strong>Reliability overview</strong>
          </div>

          <div className="topbar-right">
            <button
              className="topbar-action"
              title="Global search"
              onClick={() => navigate('/search')}
            >
              <Search size={17} />
            </button>

            <button
              className="topbar-action notification-button"
              title="Notifications"
              onClick={() => navigate('/operations')}
            >
              <Bell size={17} />
              {unread > 0 && <i>{unread > 9 ? '9+' : unread}</i>}
            </button>

            <span className="environment-pill">
              <i /> SIMULATED ENVIRONMENT
            </span>

            <span className="top-avatar">
              {user?.name?.[0]?.toUpperCase() || 'E'}
            </span>
          </div>
        </header>

        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
