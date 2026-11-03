import React, { useEffect } from 'react';

const Modal = ({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = '560px',
  footer = null,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop animate-fade-in"
      onClick={onClose}
    >
      <div
        className="modal-container animate-scale-in"
        style={{ maxWidth }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile bottom sheet drag handle */}
        <div className="bottom-sheet-drag" />

        <div className="modal-header">
          <div>
            <h3 className="modal-title">{title}</h3>
            {subtitle && <p className="modal-subtitle">{subtitle}</p>}
          </div>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close dialog">
            ✕
          </button>
        </div>

        <div className="modal-body">{children}</div>

        {footer && <div className="modal-footer">{footer}</div>}
      </div>

      <style>{`
        .modal-backdrop {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.55);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
        }
        .modal-container {
          width: 100%;
          background: var(--bg-surface);
          border-radius: var(--radius-xl);
          border: 1px solid var(--border-medium);
          box-shadow: var(--shadow-float);
          display: flex;
          flex-direction: column;
          max-height: 90vh;
          overflow: hidden;
          position: relative;
        }
        .bottom-sheet-drag {
          display: none;
        }
        .modal-header {
          padding: 24px 28px 18px 28px;
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          border-bottom: 1px solid var(--border-subtle);
        }
        .modal-title {
          font-size: 1.3rem;
          font-weight: 700;
          letter-spacing: -0.02em;
          color: var(--text-primary);
        }
        .modal-subtitle {
          font-size: 0.88rem;
          color: var(--text-tertiary);
          margin-top: 4px;
        }
        .modal-close-btn {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--bg-surface-secondary);
          color: var(--text-secondary);
          font-size: 1rem;
          transition: all var(--transition-fast);
        }
        .modal-close-btn:hover {
          background: var(--border-medium);
          color: var(--text-primary);
        }
        .modal-body {
          padding: 24px 28px;
          overflow-y: auto;
          flex: 1;
        }
        .modal-footer {
          padding: 16px 28px;
          border-top: 1px solid var(--border-subtle);
          background: var(--bg-surface-secondary);
          display: flex;
          justify-content: flex-end;
          gap: 12px;
        }
        @media (max-width: 768px) {
          .modal-backdrop {
            align-items: flex-end;
            padding: 0;
          }
          .modal-container {
            border-bottom-left-radius: 0;
            border-bottom-right-radius: 0;
            border-top-left-radius: var(--radius-xl);
            border-top-right-radius: var(--radius-xl);
            animation: bottomSheetUp 0.32s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
            max-height: 85vh;
          }
          .bottom-sheet-drag {
            display: block;
            width: 44px;
            height: 5px;
            background: var(--border-medium);
            border-radius: var(--radius-pill);
            margin: 12px auto 0 auto;
          }
          .modal-header {
            padding: 16px 20px;
          }
          .modal-body {
            padding: 20px;
          }
          .modal-footer {
            padding: 14px 20px;
          }
        }
      `}</style>
    </div>
  );
};

export default Modal;
