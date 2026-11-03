import React, { useEffect, useState } from 'react';

const ProgressRing = ({
  percentage = 0,
  size = 100,
  strokeWidth = 9,
  label = '',
  sublabel = '',
  animate = true,
  colorScheme = 'auto', // 'auto' | 'primary' | 'matched' | 'missing'
}) => {
  const [displayPercent, setDisplayPercent] = useState(0);

  useEffect(() => {
    if (!animate) {
      setDisplayPercent(percentage);
      return;
    }

    // Smooth count-up animation from 0
    let start = 0;
    const duration = 650; // ms
    const startTime = performance.now();

    const frame = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * percentage);
      setDisplayPercent(current);

      if (progress < 1) {
        requestAnimationFrame(frame);
      }
    };

    const reqId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(reqId);
  }, [percentage, animate]);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (displayPercent / 100) * circumference;

  // Determine stroke color
  let strokeColor = 'var(--color-primary)';
  if (colorScheme === 'matched' || (colorScheme === 'auto' && percentage >= 75)) {
    strokeColor = '#10B981'; // Green
  } else if (colorScheme === 'auto' && percentage >= 45) {
    strokeColor = '#F59E0B'; // Amber
  } else if (colorScheme === 'missing' || (colorScheme === 'auto' && percentage < 45)) {
    strokeColor = 'var(--color-primary)'; // OnePlus Red
  }

  return (
    <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        {/* Background track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="var(--bg-surface-secondary)"
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        {/* Animated Progress Arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          fill="transparent"
          style={{
            transition: 'stroke-dashoffset 0.65s cubic-bezier(0.2, 0.8, 0.2, 1), stroke 0.3s ease',
          }}
        />
      </svg>
      {/* Center text */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
        }}
      >
        <span style={{ fontSize: size * 0.26, fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1 }}>
          {displayPercent}%
        </span>
        {sublabel && (
          <span style={{ fontSize: Math.max(9, size * 0.11), color: 'var(--text-tertiary)', marginTop: 2, fontWeight: 500 }}>
            {sublabel}
          </span>
        )}
      </div>
      {label && (
        <span style={{ marginTop: 8, fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
          {label}
        </span>
      )}
    </div>
  );
};

export default ProgressRing;
