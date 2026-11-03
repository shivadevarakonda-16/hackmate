import React from 'react';

const Chip = ({
  children,
  variant = 'neutral', // 'matched' | 'missing' | 'primary' | 'neutral'
  icon = null,
  onRemove = null,
  className = '',
  style = {},
  onClick,
}) => {
  const getVariantClass = () => {
    switch (variant) {
      case 'matched':
        return 'chip-matched';
      case 'missing':
        return 'chip-missing';
      case 'primary':
        return 'chip-primary';
      case 'neutral':
      default:
        return 'chip-neutral';
    }
  };

  return (
    <span
      className={`chip ${getVariantClass()} ${className}`}
      style={{ cursor: onClick ? 'pointer' : 'default', ...style }}
      onClick={onClick}
    >
      {icon && <span style={{ display: 'inline-flex' }}>{icon}</span>}
      <span>{children}</span>
      {onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          style={{
            marginLeft: 4,
            cursor: 'pointer',
            opacity: 0.7,
            fontWeight: 700,
            lineHeight: 1,
          }}
          aria-label="Remove"
        >
          ×
        </button>
      )}
    </span>
  );
};

export default Chip;
