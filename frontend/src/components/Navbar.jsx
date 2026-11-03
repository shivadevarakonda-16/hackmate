import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const Navbar = ({ onToggleSidebar }) => {
  const { user, isAuthenticated, logout, pendingInvitesCount } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar-glass">
      <div className="navbar-container">
        {/* Left Section: Mobile Menu Button + Brand Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          {isAuthenticated && (
            <button
              className="sidebar-toggle-btn"
              onClick={onToggleSidebar}
              aria-label="Toggle menu"
            >
              ☰
            </button>
          )}

          <Link to={isAuthenticated ? '/dashboard' : '/'} className="navbar-brand">
            <span className="brand-dot" />
            <span className="brand-text">Hack<span style={{ color: 'var(--color-primary)' }}>Mate</span></span>
          </Link>
        </div>

        {/* Right Section: Theme Toggle, Notifications, User Menu / Login */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {/* Dark Mode Toggle */}
          <button
            className="icon-btn"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label="Toggle dark mode"
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>

          {isAuthenticated ? (
            <>
              {/* Notification Bell */}
              <Link
                to="/dashboard#invitations"
                className="icon-btn"
                title={`${pendingInvitesCount} pending invitations`}
                style={{ position: 'relative' }}
              >
                🔔
                {pendingInvitesCount > 0 && (
                  <span className="nav-badge animate-scale-in">
                    {pendingInvitesCount}
                  </span>
                )}
              </Link>

              {/* User Profile Pill */}
              <Link to="/profile" className="user-profile-pill">
                <img
                  src={user?.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(user?.name || 'User')}`}
                  alt={user?.name}
                  className="user-nav-avatar"
                />
                <div className="user-nav-info">
                  <span className="user-nav-name">{user?.name}</span>
                  <span className="user-nav-role">{user?.role === 'admin' ? 'Admin' : user?.year || 'Student'}</span>
                </div>
              </Link>

              {/* Logout button */}
              <button
                className="icon-btn logout-btn"
                onClick={handleLogout}
                title="Log out"
                aria-label="Log out"
              >
                🚪
              </button>
            </>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Link to="/auth" className="btn-pill btn-secondary" style={{ padding: '8px 18px', fontSize: '0.88rem' }}>
                Sign In
              </Link>
              <Link to="/auth?mode=register" className="btn-pill btn-primary" style={{ padding: '8px 18px', fontSize: '0.88rem' }}>
                Get Started
              </Link>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .navbar-glass {
          position: sticky;
          top: 0;
          z-index: 900;
          width: 100%;
          background: var(--bg-surface-glass);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border-bottom: 1px solid var(--bg-surface-glass-border);
          transition: background-color var(--transition-normal);
        }
        .navbar-container {
          max-width: 1440px;
          margin: 0 auto;
          height: 68px;
          padding: 0 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .sidebar-toggle-btn {
          display: none;
          font-size: 1.3rem;
          color: var(--text-primary);
          padding: 6px;
        }
        @media (max-width: 991px) {
          .sidebar-toggle-btn {
            display: inline-flex;
          }
        }
        .navbar-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          text-decoration: none;
        }
        .brand-dot {
          width: 14px;
          height: 14px;
          border-radius: 50%;
          background-color: var(--color-primary);
          box-shadow: 0 0 10px var(--color-primary-glow);
          display: inline-block;
        }
        .brand-text {
          font-size: 1.45rem;
          font-weight: 800;
          letter-spacing: -0.04em;
          color: var(--text-primary);
        }
        .icon-btn {
          width: 40px;
          height: 40px;
          border-radius: var(--radius-pill);
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--bg-surface-secondary);
          color: var(--text-primary);
          font-size: 1.1rem;
          transition: all var(--transition-fast);
        }
        .icon-btn:hover {
          background: var(--border-medium);
          transform: translateY(-1px);
        }
        .nav-badge {
          position: absolute;
          top: -3px;
          right: -3px;
          background-color: var(--color-primary);
          color: #FFFFFF;
          font-size: 0.7rem;
          font-weight: 800;
          min-width: 18px;
          height: 18px;
          border-radius: 9px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0 4px;
          box-shadow: 0 2px 6px rgba(245, 1, 12, 0.4);
        }
        .user-profile-pill {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 4px 12px 4px 6px;
          border-radius: var(--radius-pill);
          background: var(--bg-surface-secondary);
          border: 1px solid var(--border-subtle);
          text-decoration: none;
          transition: all var(--transition-fast);
        }
        .user-profile-pill:hover {
          background: var(--border-medium);
          transform: translateY(-1px);
        }
        .user-nav-avatar {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: var(--bg-surface);
        }
        .user-nav-info {
          display: flex;
          flex-direction: column;
        }
        .user-nav-name {
          font-size: 0.85rem;
          font-weight: 700;
          color: var(--text-primary);
          line-height: 1.2;
        }
        .user-nav-role {
          font-size: 0.72rem;
          color: var(--text-tertiary);
          font-weight: 500;
        }
        @media (max-width: 640px) {
          .user-nav-info {
            display: none;
          }
          .user-profile-pill {
            padding: 4px;
          }
          .navbar-container {
            padding: 0 16px;
          }
        }
      `}</style>
    </header>
  );
};

export default Navbar;
