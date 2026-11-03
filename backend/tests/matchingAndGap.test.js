const { test, describe } = require('node:test');
const assert = require('node:assert');
const {
  normalizeSkill,
  toCanonicalKey,
  analyzeSkillGap,
} = require('../utils/skillGap');
const {
  rankTeammates,
  computeInterestCompatibility,
  computeAvailabilityScore,
} = require('../utils/matchingEngine');

describe('Skill-Gap Analysis', () => {
  test('normalizes skill aliases properly', () => {
    assert.strictEqual(normalizeSkill('ml'), 'Machine Learning');
    assert.strictEqual(normalizeSkill('ML'), 'Machine Learning');
    assert.strictEqual(normalizeSkill('nodejs'), 'Node.js');
    assert.strictEqual(normalizeSkill('reactjs'), 'React');
    assert.strictEqual(normalizeSkill('ui/ux'), 'UI/UX');
    assert.strictEqual(normalizeSkill('mongo'), 'MongoDB');
    assert.strictEqual(toCanonicalKey('Node.js'), 'nodejs');
    assert.strictEqual(toCanonicalKey('node.js'), 'nodejs');
    assert.strictEqual(toCanonicalKey('ML'), 'machinelearning');
  });

  test('identifies covered and missing skills correctly', () => {
    const required = ['React', 'Node.js', 'Python', 'Machine Learning', 'MongoDB'];
    const members = [
      {
        user: {
          name: 'Aarav',
          skills: [{ name: 'React' }, { name: 'Node.js' }],
        },
      },
      {
        user: {
          name: 'Priya',
          skills: [{ name: 'MongoDB' }, { name: 'UI/UX' }],
        },
      },
    ];

    const gap = analyzeSkillGap(required, members);

    assert.strictEqual(gap.totalRequired, 5);
    assert.strictEqual(gap.coveredCount, 3);
    assert.strictEqual(gap.missingCount, 2);
    assert.strictEqual(gap.coveragePercentage, 60);

    const coveredNames = gap.coveredSkills.map(s => s.name);
    assert.ok(coveredNames.includes('React'));
    assert.ok(coveredNames.includes('Node.js'));
    assert.ok(coveredNames.includes('MongoDB'));

    assert.ok(gap.missingSkills.includes('Python'));
    assert.ok(gap.missingSkills.includes('Machine Learning'));
  });

  test('handles 100% covered skills', () => {
    const required = ['React', 'Node.js'];
    const members = [
      { user: { name: 'Solo', skills: [{ name: 'React' }, { name: 'Node.js' }] } },
    ];
    const gap = analyzeSkillGap(required, members);
    assert.strictEqual(gap.coveragePercentage, 100);
    assert.strictEqual(gap.missingSkills.length, 0);
  });
});

describe('Matching Engine', () => {
  const competition = {
    title: 'Smart India AI Hackathon 2026',
    domain: 'Artificial Intelligence',
    tags: ['AI', 'Python', 'Machine Learning'],
    requiredSkills: ['React', 'Node.js', 'Python', 'Machine Learning', 'MongoDB'],
  };

  const team = {
    name: 'NeuralCoders',
    members: [
      { user: { name: 'Aarav', skills: [{ name: 'React' }, { name: 'Node.js' }] } },
      { user: { name: 'Priya', skills: [{ name: 'MongoDB' }, { name: 'UI/UX' }] } },
    ],
  };

  test('ranks candidate filling missing skills highest', () => {
    const candidates = [
      {
        _id: 'cand1',
        name: 'Rohan Mehta',
        skills: [{ name: 'Python' }, { name: 'Machine Learning' }, { name: 'PyTorch' }],
        interests: ['Artificial Intelligence', 'Data Science'],
        preferredRoles: ['ML Engineer'],
        availability: { type: 'Weekends', hoursPerWeek: 20 },
      },
      {
        _id: 'cand2',
        name: 'Dev Only',
        skills: [{ name: 'HTML' }, { name: 'CSS' }],
        interests: ['Web Design'],
        preferredRoles: ['Frontend Developer'],
        availability: { type: 'Weekdays', hoursPerWeek: 5 },
      },
    ];

    const results = rankTeammates({
      team,
      competition,
      candidates,
      excludedUserIds: [],
    });

    assert.strictEqual(results.length, 2);
    // Rohan fills both missing skills (Python & Machine Learning)
    assert.strictEqual(results[0].candidate.name, 'Rohan Mehta');
    assert.ok(results[0].score >= 80, `Expected score >= 80, got ${results[0].score}`);
    assert.strictEqual(results[0].matchedMissingSkills.length, 2);
    assert.ok(results[0].matchedMissingSkills.includes('Python'));
    assert.ok(results[0].matchedMissingSkills.includes('Machine Learning'));
    assert.ok(results[0].explanation.includes('Fills 2 of 2 missing skills'));

    // Dev Only fills 0 missing skills
    assert.strictEqual(results[1].candidate.name, 'Dev Only');
    assert.strictEqual(results[1].matchedMissingSkills.length, 0);
    assert.ok(results[1].score < results[0].score);
  });

  test('excludes members and pending invitees', () => {
    const candidates = [
      { _id: 'cand1', name: 'Candidate 1', skills: [{ name: 'Python' }] },
      { _id: 'cand2', name: 'Candidate 2', skills: [{ name: 'Python' }] },
    ];

    const results = rankTeammates({
      team,
      competition,
      candidates,
      excludedUserIds: ['cand1'],
    });

    assert.strictEqual(results.length, 1);
    assert.strictEqual(results[0].candidate.name, 'Candidate 2');
  });
});
