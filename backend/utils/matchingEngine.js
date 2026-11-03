/**
 * HackMate Teammate Matching Engine
 * Computes complementary matching score between candidate students and a team/competition.
 *
 * Formula:
 * Score = 0.50 × MissingSkillCoverage
 *       + 0.25 × CompetitionSkillRelevance
 *       + 0.15 × InterestCompatibility
 *       + 0.10 × Availability
 */

const {
  toCanonicalKey,
  normalizeSkill,
  extractSkillNames,
  analyzeSkillGap,
} = require('./skillGap');

/**
 * Calculates Jaccard-style interest compatibility between student interests and competition domain/tags.
 * @param {string[]} studentInterests
 * @param {string} domain
 * @param {string[]} competitionTags
 * @returns {number} 0.0 to 1.0
 */
function computeInterestCompatibility(studentInterests = [], domain = '', competitionTags = []) {
  const normInterests = (studentInterests || [])
    .map(i => i.toLowerCase().trim())
    .filter(Boolean);

  const compTokens = new Set();
  if (domain) {
    domain
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter(w => w.length > 2)
      .forEach(w => compTokens.add(w));
  }
  (competitionTags || []).forEach(tag => {
    tag
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter(w => w.length > 2)
      .forEach(w => compTokens.add(w));
  });

  if (normInterests.length === 0 || compTokens.size === 0) {
    return 0.5; // neutral baseline
  }

  // Tokenize student interests
  const studentTokens = new Set();
  normInterests.forEach(interest => {
    interest
      .split(/[^a-z0-9]+/)
      .filter(w => w.length > 2)
      .forEach(w => studentTokens.add(w));
  });

  let intersectionCount = 0;
  studentTokens.forEach(token => {
    if (compTokens.has(token)) {
      intersectionCount++;
    }
  });

  const unionSize = new Set([...studentTokens, ...compTokens]).size;
  if (unionSize === 0) return 0.5;

  const rawJaccard = intersectionCount / unionSize;
  // Scale with soft floor so slight matches give reasonable affinity
  return Math.min(1, Math.max(0.2, rawJaccard * 2.5));
}

/**
 * Calculates availability compatibility (hours + schedule flexibility).
 * @param {object} availability
 * @returns {number} 0.0 to 1.0
 */
function computeAvailabilityScore(availability = {}) {
  const hours = availability.hoursPerWeek || 10;
  const type = (availability.type || 'Flexible').toLowerCase();

  // Hours score (target is ~20 hrs for active hackathon participation)
  let hoursScore = 0.5;
  if (hours >= 20) hoursScore = 1.0;
  else if (hours >= 15) hoursScore = 0.85;
  else if (hours >= 10) hoursScore = 0.7;
  else hoursScore = 0.5;

  // Schedule type score: Weekends & Flexible are ideal for hackathons
  let scheduleScore = 0.8;
  if (type === 'flexible' || type === 'full-time') {
    scheduleScore = 1.0;
  } else if (type === 'weekends') {
    scheduleScore = 0.95;
  } else if (type === 'weekdays') {
    scheduleScore = 0.75;
  }

  return 0.6 * hoursScore + 0.4 * scheduleScore;
}

/**
 * Generates an intuitive human-readable explanation of why this candidate was recommended.
 */
function generateExplanation({
  matchedMissing,
  totalMissing,
  matchedReq,
  totalReq,
  availability,
  interestMatchNotes,
}) {
  const parts = [];

  if (totalMissing > 0) {
    if (matchedMissing.length > 0) {
      parts.push(
        `Fills ${matchedMissing.length} of ${totalMissing} missing skills (${matchedMissing.join(', ')})`
      );
    } else {
      parts.push(`Does not fill remaining missing skills`);
    }
  } else {
    parts.push(`Team already covers all required skills; brings strong complementary depth`);
  }

  if (totalReq > 0) {
    parts.push(`has ${matchedReq.length} of ${totalReq} required competition skills`);
  }

  if (interestMatchNotes) {
    parts.push(interestMatchNotes);
  }

  const availType = availability?.type || 'Flexible';
  const hours = availability?.hoursPerWeek || 15;
  parts.push(`available ${availType.toLowerCase()} (~${hours} hrs/wk)`);

  return parts.join(', ') + '.';
}

/**
 * Evaluates candidate students and ranks them based on the matching engine formula.
 *
 * @param {object} params
 * @param {object} params.team - Populated Team object
 * @param {object} params.competition - Competition object with requiredSkills, domain, tags
 * @param {Array<object>} params.candidates - Array of User objects
 * @param {Array<string>} params.excludedUserIds - Array of User IDs to exclude (members, pending invites)
 * @param {object} [params.filters] - Optional filters { role, availability, minScore }
 * @returns {Array<object>} Ranked recommendations
 */
function rankTeammates({
  team,
  competition,
  candidates = [],
  excludedUserIds = [],
  filters = {},
}) {
  if (!competition) return [];

  // 1. Run skill gap on team
  const gap = analyzeSkillGap(
    competition.requiredSkills || [],
    team?.members || []
  );

  const missingCanonicalMap = new Map(); // canonical -> display name
  gap.missingSkills.forEach(skillName => {
    missingCanonicalMap.set(toCanonicalKey(skillName), skillName);
  });

  const requiredCanonicalMap = new Map();
  (competition.requiredSkills || []).forEach(reqSkill => {
    requiredCanonicalMap.set(toCanonicalKey(reqSkill), normalizeSkill(reqSkill));
  });

  const excludedSet = new Set(excludedUserIds.map(id => id.toString()));

  const results = [];

  for (const candidate of candidates) {
    const candidateId = (candidate._id || candidate.id).toString();

    // Exclude if already in team or pending invitation
    if (excludedSet.has(candidateId)) {
      continue;
    }

    // Role filter
    if (filters.role && filters.role.trim() !== '') {
      const targetRole = filters.role.toLowerCase().trim();
      const userRoles = (candidate.preferredRoles || []).map(r => r.toLowerCase());
      const hasRole = userRoles.some(r => r.includes(targetRole) || targetRole.includes(r));
      if (!hasRole) continue;
    }

    // Availability filter
    if (filters.availability && filters.availability.trim() !== '') {
      const targetAvail = filters.availability.toLowerCase().trim();
      const userAvail = (candidate.availability?.type || '').toLowerCase();
      if (!userAvail.includes(targetAvail) && userAvail !== 'flexible') {
        continue;
      }
    }

    // Extract candidate skills
    const candidateRawSkills = extractSkillNames(candidate.skills || []);
    const candidateCanonicalSet = new Set();
    const candidateSkillDisplayMap = new Map();

    candidateRawSkills.forEach(s => {
      const key = toCanonicalKey(s);
      if (key) {
        candidateCanonicalSet.add(key);
        candidateSkillDisplayMap.set(key, normalizeSkill(s));
      }
    });

    // 1. Missing Skill Coverage (Weight: 0.50)
    const matchedMissing = [];
    missingCanonicalMap.forEach((displayName, key) => {
      if (candidateCanonicalSet.has(key)) {
        matchedMissing.push(displayName);
      }
    });

    let missingCoverageScore = 1.0;
    if (gap.missingSkills.length > 0) {
      missingCoverageScore = matchedMissing.length / gap.missingSkills.length;
    }

    // 2. Competition Skill Relevance (Weight: 0.25)
    const matchedReq = [];
    requiredCanonicalMap.forEach((displayName, key) => {
      if (candidateCanonicalSet.has(key)) {
        matchedReq.push(displayName);
      }
    });

    const totalReqCount = (competition.requiredSkills || []).length;
    const reqRelevanceScore = totalReqCount > 0
      ? matchedReq.length / totalReqCount
      : 1.0;

    // 3. Interest Compatibility (Weight: 0.15)
    const interestScore = computeInterestCompatibility(
      candidate.interests || [],
      competition.domain || '',
      competition.tags || []
    );

    // 4. Availability Score (Weight: 0.10)
    const availScore = computeAvailabilityScore(candidate.availability);

    // Weighted Score (0 to 100)
    const totalScoreFloat =
      (0.50 * missingCoverageScore +
       0.25 * reqRelevanceScore +
       0.15 * interestScore +
       0.10 * availScore) * 100;

    const finalScore = Math.min(100, Math.max(0, Math.round(totalScoreFloat)));

    // Min score filter
    if (filters.minScore && finalScore < Number(filters.minScore)) {
      continue;
    }

    // Interest notes for explanation
    let interestNote = '';
    const candInterests = candidate.interests || [];
    if (candInterests.length > 0) {
      interestNote = `shares interest in ${candInterests.slice(0, 2).join(' & ')}`;
    }

    const explanation = generateExplanation({
      matchedMissing,
      totalMissing: gap.missingSkills.length,
      matchedReq,
      totalReq: totalReqCount,
      availability: candidate.availability,
      interestMatchNotes: interestNote,
    });

    results.push({
      candidate: {
        _id: candidate._id,
        name: candidate.name,
        email: candidate.email,
        college: candidate.college,
        year: candidate.year,
        branch: candidate.branch,
        avatar: candidate.avatar,
        bio: candidate.bio,
        skills: candidate.skills,
        interests: candidate.interests,
        preferredRoles: candidate.preferredRoles,
        availability: candidate.availability,
        experience: candidate.experience,
      },
      score: finalScore,
      breakdown: {
        missingSkillCoverage: Math.round(missingCoverageScore * 100),
        competitionSkillRelevance: Math.round(reqRelevanceScore * 100),
        interestCompatibility: Math.round(interestScore * 100),
        availability: Math.round(availScore * 100),
      },
      matchedMissingSkills: matchedMissing,
      matchedRequiredSkills: matchedReq,
      explanation,
    });
  }

  // Sort descending by score, tie-breaker: missing skills matched count
  results.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return b.matchedMissingSkills.length - a.matchedMissingSkills.length;
  });

  return results;
}

module.exports = {
  computeInterestCompatibility,
  computeAvailabilityScore,
  generateExplanation,
  rankTeammates,
};
