/**
 * Skill-Gap Analysis Utility
 * Analyzes the gap between a competition's required skills and the current skills of a team.
 */

const SKILL_ALIASES = {
  ml: 'Machine Learning',
  'machine learning': 'Machine Learning',
  node: 'Node.js',
  nodejs: 'Node.js',
  'node.js': 'Node.js',
  react: 'React',
  reactjs: 'React',
  'react.js': 'React',
  'react native': 'React Native',
  reactnative: 'React Native',
  'ui/ux': 'UI/UX',
  uiux: 'UI/UX',
  'ui ux': 'UI/UX',
  'ux/ui': 'UI/UX',
  mongo: 'MongoDB',
  mongodb: 'MongoDB',
  k8s: 'Kubernetes',
  kubernetes: 'Kubernetes',
  docker: 'Docker',
  aws: 'AWS',
  gcp: 'GCP',
  azure: 'Azure',
  postgres: 'PostgreSQL',
  postgresql: 'PostgreSQL',
  next: 'Next.js',
  nextjs: 'Next.js',
  'next.js': 'Next.js',
  express: 'Express.js',
  expressjs: 'Express.js',
  'express.js': 'Express.js',
  ai: 'Artificial Intelligence',
  'artificial intelligence': 'Artificial Intelligence',
  dl: 'Deep Learning',
  'deep learning': 'Deep Learning',
  nlp: 'NLP',
  'natural language processing': 'NLP',
  cv: 'Computer Vision',
  'computer vision': 'Computer Vision',
  'cyber security': 'Cybersecurity',
  cybersecurity: 'Cybersecurity',
  tailwind: 'Tailwind CSS',
  tailwindcss: 'Tailwind CSS',
  fastapi: 'FastAPI',
  solidity: 'Solidity',
  flutter: 'Flutter',
  vue: 'Vue.js',
  vuejs: 'Vue.js',
  angular: 'Angular',
  python: 'Python',
  java: 'Java',
  cpp: 'C++',
  'c++': 'C++',
  golang: 'Go',
  go: 'Go',
  rust: 'Rust',
  typescript: 'TypeScript',
  javascript: 'JavaScript',
  graphql: 'GraphQL',
};

/**
 * Normalizes a skill string into a canonical representation.
 * @param {string} skill
 * @returns {string} Canonical skill name
 */
function normalizeSkill(skill) {
  if (!skill || typeof skill !== 'string') return '';
  const cleaned = skill.trim().toLowerCase();
  if (SKILL_ALIASES[cleaned]) {
    return SKILL_ALIASES[cleaned];
  }
  // Try stripped punctuation match
  const stripped = cleaned.replace(/[^a-z0-9]/g, '');
  for (const [key, val] of Object.entries(SKILL_ALIASES)) {
    if (key.replace(/[^a-z0-9]/g, '') === stripped) {
      return val;
    }
  }
  // Default: capitalize words nicely
  return skill
    .trim()
    .split(/\s+/)
    .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

/**
 * Canonical comparison key (lowercase, alphanumeric).
 * @param {string} skill
 * @returns {string}
 */
function toCanonicalKey(skill) {
  const norm = normalizeSkill(skill);
  return norm.toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * Extracts a flat array of normalized skill names from an array of skill objects or strings.
 * @param {Array<string|object>} skills
 * @returns {string[]}
 */
function extractSkillNames(skills) {
  if (!Array.isArray(skills)) return [];
  return skills
    .map(item => {
      if (!item) return '';
      if (typeof item === 'string') return item;
      return item.name || '';
    })
    .filter(Boolean);
}

/**
 * Analyzes the gap between required skills and team skills.
 *
 * @param {string[]} requiredSkills - List of skills required by competition
 * @param {Array<object>} members - List of team members (with their skills array populated)
 * @returns {object} Analysis result { coveredSkills, missingSkills, coveragePercentage, teamSkills, ... }
 */
function analyzeSkillGap(requiredSkills = [], members = []) {
  const safeRequired = Array.isArray(requiredSkills) ? requiredSkills : [];
  const safeMembers = Array.isArray(members) ? members : [];

  // Collect and normalize all skills present in the team
  const teamSkillsMap = new Map(); // canonicalKey -> { name, contributors: [] }

  safeMembers.forEach(member => {
    const userObj = member.user || member;
    const rawSkills = extractSkillNames(userObj.skills || []);
    const memberName = userObj.name || 'Member';

    rawSkills.forEach(rawSkill => {
      const canonicalKey = toCanonicalKey(rawSkill);
      const normalizedName = normalizeSkill(rawSkill);
      if (!canonicalKey) return;

      if (!teamSkillsMap.has(canonicalKey)) {
        teamSkillsMap.set(canonicalKey, {
          name: normalizedName,
          contributors: [memberName],
        });
      } else {
        const entry = teamSkillsMap.get(canonicalKey);
        if (!entry.contributors.includes(memberName)) {
          entry.contributors.push(memberName);
        }
      }
    });
  });

  const coveredSkills = [];
  const missingSkills = [];

  safeRequired.forEach(reqSkill => {
    const canonicalReqKey = toCanonicalKey(reqSkill);
    const normalizedReq = normalizeSkill(reqSkill);

    if (teamSkillsMap.has(canonicalReqKey)) {
      const match = teamSkillsMap.get(canonicalReqKey);
      coveredSkills.push({
        name: normalizedReq,
        contributors: match.contributors,
      });
    } else {
      missingSkills.push(normalizedReq);
    }
  });

  const totalRequired = safeRequired.length;
  const coveragePercentage = totalRequired > 0
    ? Math.round((coveredSkills.length / totalRequired) * 100)
    : 100;

  // Flattened list of all team skills for reference
  const allTeamSkills = Array.from(teamSkillsMap.values()).map(v => v.name);

  return {
    totalRequired,
    coveredCount: coveredSkills.length,
    missingCount: missingSkills.length,
    coveragePercentage,
    coveredSkills, // array of { name, contributors }
    missingSkills, // array of string names
    teamSkills: allTeamSkills,
  };
}

module.exports = {
  SKILL_ALIASES,
  normalizeSkill,
  toCanonicalKey,
  extractSkillNames,
  analyzeSkillGap,
};
