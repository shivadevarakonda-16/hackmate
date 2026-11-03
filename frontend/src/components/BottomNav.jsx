import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const BottomNav = () => {
  const { isAuthenticated, pendingInvitesCount, isAdmin } = useAuth();

  if (!isAuthenticated) return null;

  return (
    <nav className="bottom-nav-bar">
      <NavLink to="/dashboard" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
        <span className="bottom-nav-icon">📊</span>
        <span className="bottom-nav-label">Home</span>
        {pendingInvitesCount > 0 && <span className="bottom-nav-dot" />}
      </NavLink>

      <NavLink to="/competitions" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
        <span className="bottom-nav-icon">🏆</span>
        <span className="bottom-nav-label">Events</span>
      </NavLink>

      <NavLink to="/skill-gap" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
        <div className="bottom-nav-fab">
          <span>⚡</span>
        </div>
        <span className="bottom-nav-label">Skill Gap</span>
      </NavLink>

      <NavLink to="/teams" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
        <span className="bottom-nav-icon">👥</span>
        <span className="bottom-nav-label">Teams</span>
      </NavLink>

      <NavLink to={isAdmin ? "/admin" : "/profile"} className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
        <span className="bottom-nav-icon">{isAdmin ? '🛡️' : '👤'}</span>
        <span className="bottom-nav-label">{isAdmin ? 'Admin' : 'Profile'}</span>
      </NavLink>

      <style>{`
        .bottom-nav-bar {
          display: none;
        }
        @media (max-width: 991px) {
          .bottom-nav-bar {
            display: flex;
            align-items: center;
            justify-content: space-around;
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            height: 68px;
            background: var(--bg-surface-glass);
            backdrop-filter: blur(20px);
            -webkit-backdrop-filter: blur(20px);
            border-top: 1px solid var(--border-subtle);
            box-shadow: var(--shadow-float);
            z-index: 950;
            padding-bottom: env(safe-area-inset-bottom, 0px);
          }
          .bottom-nav-item {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 2px;
            text-decoration: none;
            color: var(--text-tertiary);
            font-size: 0.72rem;
            font-weight: 600;
            flex: 1;
            position: relative;
            transition: color var(--transition-fast);
          }
          .bottom-nav-item.active {
            color: var(--color-primary);
          }
          .bottom-nav-icon {
            font-size: 1.25rem;
            line-height: 1;
          }
          .bottom-nav-dot {
            position: absolute;
            top: 2px;
            right: 28%;
            width: 7px;
            height: 7px;
            border-radius: 50%;
            background-color: var(--color-primary);
          }
          .bottom-nav-fab {
            width: 40px;
            height: 40px;
            border-radius: 50%;
            background: var(--color-primary);
            color: #FFF;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.2rem;
            box-shadow: var(--shadow-glow);
            margin-top: -14px;
            transition: transform var(--transition-fast);
          }
          .bottom-nav-item.active .bottom-nav-fab {
            transform: scale(1.08);
          }
        }
      `}</style>
    </nav>
  );
};

export default BottomNav;
