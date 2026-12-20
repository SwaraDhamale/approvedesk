import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  FileText,
  History,
  ClipboardCheck,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { BrandLogo } from './BrandLogo.jsx';
import { Avatar } from './Avatar.jsx';

const PAGE_TITLES = {
  '/': {
    title: 'Dashboard',
    subtitle: 'Overview of approval activity, status breakdown, and metrics',
  },
  '/submit': {
    title: 'New Request',
    subtitle: 'Submit a new purchase, expense, or operational approval request',
  },
  '/review': {
    title: 'Review Queue',
    subtitle: 'Pending employee requests awaiting your decision',
  },
  '/requests': {
    title: 'Requests',
    subtitle: 'Browse, filter, and inspect submitted approval requests',
  },
  '/history': {
    title: 'Request History',
    subtitle: 'Complete audit trail of submissions, approvals, rejections, and comments',
  },
};

export function Layout() {
  const { user, logout, pendingCount } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isManager = user?.role === 'manager';
  const pageMeta = PAGE_TITLES[location.pathname] || PAGE_TITLES['/'];

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <BrandLogo showTagline light />
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="mobile-menu-btn"
              style={{
                background: 'rgba(255,255,255,0.08)',
                borderColor: 'rgba(255,255,255,0.12)',
                color: '#E2E8F0',
                width: 30,
                height: 30,
              }}
              aria-label="Close navigation"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div className={`sidebar-role-chip ${isManager ? 'manager' : 'employee'}`}>
          {isManager ? <ShieldCheck size={12} /> : <UserCheck size={12} />}
          {isManager ? 'Manager Console' : 'Employee Portal'}
        </div>

        <nav className="sidebar-nav" aria-label="Primary navigation">
          <div className="nav-section-label">Workspace</div>

          <NavLink
            to="/"
            end
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <span className="nav-link-left">
              <LayoutDashboard size={18} />
              <span>Dashboard</span>
            </span>
          </NavLink>

          {isManager ? (
            <NavLink
              to="/review"
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <span className="nav-link-left">
                <ClipboardCheck size={18} />
                <span>Review Queue</span>
              </span>
              {pendingCount > 0 && <span className="nav-badge tabular">{pendingCount}</span>}
            </NavLink>
          ) : (
            <NavLink
              to="/submit"
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <span className="nav-link-left">
                <PlusCircle size={18} />
                <span>Submit Request</span>
              </span>
            </NavLink>
          )}

          <NavLink
            to="/requests"
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <span className="nav-link-left">
              <FileText size={18} />
              <span>{isManager ? 'All Requests' : 'My Requests'}</span>
            </span>
          </NavLink>

          <NavLink
            to="/history"
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <span className="nav-link-left">
              <History size={18} />
              <span>Request History</span>
            </span>
          </NavLink>

          {isManager && (
            <>
              <div className="nav-section-label" style={{ marginTop: 12 }}>
                Actions
              </div>
              <NavLink
                to="/submit"
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <span className="nav-link-left">
                  <PlusCircle size={18} />
                  <span>New Request</span>
                </span>
              </NavLink>
            </>
          )}
        </nav>

        <div className="sidebar-footer">
          <div className="user-card">
            <Avatar name={user?.name} variant="navy" />
            <div className="user-meta">
              <div className="user-name">{user?.name}</div>
              <div className="user-sub">
                {user?.jobTitle || user?.role} · {user?.department}
              </div>
            </div>
          </div>
          <button type="button" className="logout-btn" onClick={handleLogout}>
            <LogOut size={15} />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={19} />
            </button>
            <div style={{ minWidth: 0 }}>
              <h1 className="topbar-title">{pageMeta.title}</h1>
              <p className="topbar-subtitle">{pageMeta.subtitle}</p>
            </div>
          </div>

          <div className="topbar-right">
            {isManager && location.pathname !== '/review' && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => navigate('/review')}
              >
                <ClipboardCheck size={15} />
                Review Queue{pendingCount > 0 ? ` (${pendingCount})` : ''}
              </button>
            )}
            {!isManager && location.pathname !== '/submit' && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => navigate('/submit')}
              >
                <PlusCircle size={15} />
                New Request
              </button>
            )}
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
