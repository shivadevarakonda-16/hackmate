import React, { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext();

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      removeToast(id);
    }, 3800);
  }, [removeToast]);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="toast-portal">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`toast-item toast-${toast.type} animate-slide-up`}
            onClick={() => removeToast(toast.id)}
          >
            <div className="toast-indicator" />
            <span className="toast-text">{toast.message}</span>
            <button className="toast-close" aria-label="Close toast">×</button>
          </div>
        ))}
      </div>
      <style>{`
        .toast-portal {
          position: fixed;
          bottom: 24px;
          right: 24px;
          z-index: 9999;
          display: flex;
          flex-direction: column;
          gap: 10px;
          max-width: 380px;
          width: calc(100% - 32px);
          pointer-events: none;
        }
        @media (max-width: 640px) {
          .toast-portal {
            bottom: 84px;
            left: 16px;
            right: 16px;
            width: auto;
          }
        }
        .toast-item {
          pointer-events: auto;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 14px 18px;
          border-radius: var(--radius-lg);
          background: var(--bg-surface-glass);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border: 1px solid var(--border-medium);
          box-shadow: var(--shadow-lg);
          color: var(--text-primary);
          font-size: 0.9rem;
          font-weight: 500;
          cursor: pointer;
          transition: transform var(--transition-fast), opacity var(--transition-fast);
        }
        .toast-item:hover {
          transform: translateY(-2px);
        }
        .toast-indicator {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .toast-info .toast-indicator { background-color: var(--color-primary); }
        .toast-success .toast-indicator { background-color: #10B981; }
        .toast-error .toast-indicator { background-color: #EF4444; }
        .toast-warning .toast-indicator { background-color: #F59E0B; }
        .toast-text {
          flex: 1;
          line-height: 1.4;
        }
        .toast-close {
          color: var(--text-tertiary);
          font-size: 1.2rem;
          line-height: 1;
        }
      `}</style>
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);
