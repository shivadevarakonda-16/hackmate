import React from 'react';
import Button from './Button';

const EmptyState = ({
  icon = '🔍',
  title = 'No items found',
  description = 'There are no records matching your current filter criteria.',
  actionLabel = null,
  onAction = null,
}) => {
  return (
    <div className="state-container animate-fade-in">
      <div className="state-icon">{icon}</div>
      <h4 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 6 }}>
        {title}
      </h4>
      <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', maxWidth: 420, marginBottom: actionLabel ? 20 : 0 }}>
        {description}
      </p>
      {actionLabel && onAction && (
        <Button variant="primary" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
};

export default EmptyState;
