import React from 'react';
import Chip from './Chip';

const SkillBadge = ({
  skill,
  status = 'neutral', // 'matched' | 'missing' | 'neutral'
  showProficiency = true,
  onRemove = null,
}) => {
  const name = typeof skill === 'string' ? skill : skill?.name || '';
  const proficiency = typeof skill === 'object' ? skill?.proficiency || 'Intermediate' : 'Intermediate';

  const getDots = () => {
    switch (proficiency) {
      case 'Advanced':
        return 3;
      case 'Beginner':
        return 1;
      case 'Intermediate':
      default:
        return 2;
    }
  };

  const dots = getDots();

  return (
    <Chip variant={status} onRemove={onRemove}>
      <span style={{ fontWeight: 600 }}>{name}</span>
      {showProficiency && (
        <span
          title={`Proficiency: ${proficiency}`}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 2.5,
            marginLeft: 3,
            opacity: 0.8,
          }}
        >
          {[1, 2, 3].map((i) => (
            <span
              key={i}
              style={{
                width: 4,
                height: 4,
                borderRadius: '50%',
                backgroundColor: i <= dots ? 'currentColor' : 'transparent',
                border: '1px solid currentColor',
                display: 'inline-block',
              }}
            />
          ))}
        </span>
      )}
    </Chip>
  );
};

export default SkillBadge;
