import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ isOpen, onClose }) => {
  const { user, isAdmin, pendingInvitesCount } = useAuth();

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: '📊' },
    { to: '/competitions', label: 'Competitions', icon: '🏆' },
    { to: '/teams', label: 'My Teams', icon: '👥' },
    { to: '/skill-gap', label: 'Skill-Gap Analyzer', icon: '⚡' },
    { to: '/recommendations', label: 'Find Teammates', icon: '🎯' },
    { to: '/profile', label: 'My Profile', icon: '👤' },
  ];

  if (isAdmin) {
    navItems.push({ to: '/admin', label: 'Admin Console', icon: '🛡️' });
  }

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
        />
      )}

      <aside className={`sidebar-container ${isOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-section-title">NAVIGATION</div>

        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                `sidebar-item ${isActive ? 'sidebar-item-active' : ''}`
              }
            >
              <span className="sidebar-icon">{item.icon}</span>
              <span className="sidebar-label">{item.label}</span>
              {item.to === '/dashboard' && pendingInvitesCount > 0 && (
                <span className="sidebar-badge">{pendingInvitesCount}</span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Bottom card in sidebar */}
        <div className="sidebar-bottom-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <span style={{ fontSize: '1.2rem' }}>💡</span>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              Pro Tip
            </span>
          </div>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
            Complementary skills yield 40% higher hackathon placement. Run the Skill-Gap Analyzer on your team!
          </p>
        </div>
      </aside>

      <style>{`
        .sidebar-container {
          position: fixed;
          top: 68px;
          left: 0;
          bottom: 0;
          width: 280px;
          background: var(--bg-surface);
          border-right: 1px solid var(--border-subtle);
          padding: 24px 18px;
          display: flex;
          flex-direction: column;
          z-index: 850;
          transition: transform var(--transition-normal);
        }
        .sidebar-section-title {
          font-size: 0.72rem;
          font-weight: 800;
          letter-spacing: 0.08em;
          color: var(--text-tertiary);
          margin-bottom: 12px;
          padding-left: 14px;
        }
        .sidebar-nav {
          display: flex;
          flex-direction: column;
          gap: 6px;
          flex: 1;
        }
        .sidebar-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          border-radius: var(--radius-pill);
          color: var(--text-secondary);
          font-weight: 600;
          font-size: 0.92rem;
          text-decoration: none;
          transition: all var(--transition-fast);
          position: relative;
        }
        .sidebar-item:hover {
          background: var(--bg-surface-secondary);
          color: var(--text-primary);
          transform: translateX(3px);
        }
        .sidebar-item-active {
          background: var(--color-primary-tint) !important;
          color: var(--color-primary) !important;
          font-weight: 700;
        }
        .sidebar-icon {
          font-size: 1.15rem;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .sidebar-badge {
          margin-left: auto;
          background-color: var(--color-primary);
          color: #FFF;
          font-size: 0.72rem;
          font-weight: 700;
          padding: 2px 7px;
          border-radius: var(--radius-pill);
        }
        .sidebar-bottom-card {
          margin-top: auto;
          background: var(--bg-surface-secondary);
          border-radius: var(--radius-md);
          padding: 16px;
          border: 1px solid var(--border-subtle);
        }
        .sidebar-backdrop {
          display: none;
        }
        @media (max-width: 991px) {
          .sidebar-container {
            transform: translateX(-100%);
            box-shadow: var(--shadow-float);
          }
          .sidebar-open {
            transform: translateX(0);
          }
          .sidebar-backdrop {
            display: block;
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.45);
            backdrop-filter: blur(4px);
            z-index: 840;
          }
        }
      `}</style>
    </>
  );
};

export default Sidebar;
