import React from 'react';

export const SkeletonCard = ({ height = 180, count = 1 }) => {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="shimmer-box"
          style={{
            height,
            width: '100%',
            borderRadius: 'var(--radius-lg)',
            marginBottom: 20,
          }}
        />
      ))}
    </>
  );
};

export const SkeletonProfile = () => {
  return (
    <div
      style={{
        padding: 24,
        borderRadius: 'var(--radius-lg)',
        background: 'var(--bg-surface)',
        border: '1px solid var(--border-subtle)',
      }}
    >
      <div style={{ display: 'flex', gap: 18, alignItems: 'center', marginBottom: 20 }}>
        <div className="shimmer-box" style={{ width: 72, height: 72, borderRadius: '50%' }} />
        <div style={{ flex: 1 }}>
          <div className="shimmer-box" style={{ width: '45%', height: 24, marginBottom: 8 }} />
          <div className="shimmer-box" style={{ width: '65%', height: 16 }} />
        </div>
      </div>
      <div className="shimmer-box" style={{ width: '100%', height: 18, marginBottom: 10 }} />
      <div className="shimmer-box" style={{ width: '85%', height: 18 }} />
    </div>
  );
};

export default SkeletonCard;
