import React from 'react';

const ComparisonChart = ({ requiredSkills = [], coveredSkills = [], missingSkills = [] }) => {
  const coveredMap = new Map();
  coveredSkills.forEach((item) => {
    coveredMap.set(item.name.toLowerCase(), item.contributors || []);
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {requiredSkills.map((reqSkill, idx) => {
        const isCovered = coveredMap.has(reqSkill.toLowerCase());
        const contributors = coveredMap.get(reqSkill.toLowerCase()) || [];

        return (
          <div
            key={idx}
            style={{
              padding: '14px 18px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: isCovered ? 'var(--color-matched-bg)' : 'var(--color-missing-bg)',
              border: `1.5px solid ${isCovered ? 'var(--color-matched-border)' : 'var(--color-missing-border)'}`,
              transition: 'all var(--transition-normal)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.78rem',
                    fontWeight: 800,
                    backgroundColor: isCovered ? 'var(--color-matched-text)' : 'var(--color-missing-text)',
                    color: '#FFFFFF',
                  }}
                >
                  {isCovered ? '✓' : '!'}
                </span>
                <span style={{ fontWeight: 700, fontSize: '0.98rem', color: isCovered ? 'var(--color-matched-text)' : 'var(--color-missing-text)' }}>
                  {reqSkill}
                </span>
              </div>
              <span
                style={{
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  color: isCovered ? 'var(--color-matched-text)' : 'var(--color-missing-text)',
                }}
              >
                {isCovered ? 'Covered' : 'Skill Gap'}
              </span>
            </div>

            {/* Visual comparative bar */}
            <div
              style={{
                width: '100%',
                height: 8,
                backgroundColor: 'var(--bg-surface)',
                borderRadius: 'var(--radius-pill)',
                overflow: 'hidden',
                position: 'relative',
              }}
            >
              <div
                style={{
                  width: isCovered ? '100%' : '0%',
                  height: '100%',
                  backgroundColor: isCovered ? '#10B981' : '#EF4444',
                  borderRadius: 'var(--radius-pill)',
                  transition: 'width 0.8s cubic-bezier(0.2, 0.8, 0.2, 1)',
                }}
              />
            </div>

            {/* Contributor or action info */}
            <div style={{ marginTop: 6, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              {isCovered ? (
                <span>
                  Covered by: <strong>{contributors.join(', ') || 'Team members'}</strong>
                </span>
              ) : (
                <span style={{ color: 'var(--color-missing-text)', fontWeight: 500 }}>
                  Needs teammate proficient in <strong>{reqSkill}</strong>
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ComparisonChart;
