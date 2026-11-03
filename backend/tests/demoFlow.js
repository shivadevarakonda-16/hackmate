const API = 'http://localhost:5000/api';

async function req(url, options = {}) {
  const fullUrl = `${API}${url}`;
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const res = await fetch(fullUrl, {
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) {
    const err = new Error(data.message || `Request failed with status ${res.status}`);
    err.response = { data, status: res.status };
    throw err;
  }
  return data;
}

async function testDemoScenario() {
  console.log('====================================================');
  console.log('🚀 TESTING HACKMATE DEMO SCENARIO END-TO-END');
  console.log('====================================================\n');

  // Step 1: Login as Aarav Sharma (Team Leader)
  console.log('Step 1: Logging in as Aarav Sharma...');
  const aaravLogin = await req('/auth/login', {
    method: 'POST',
    body: { email: 'aarav@hackmate.dev', password: 'Student@123' },
  });
  const aaravToken = aaravLogin.token;
  const aaravUser = aaravLogin.user;
  console.log(`✓ Logged in as: ${aaravUser.name} (${aaravUser.email})`);

  const aaravHeaders = { Authorization: `Bearer ${aaravToken}` };

  // Step 2: Fetch Aarav's teams and find "NeuralCoders"
  console.log('\nStep 2: Finding active team "NeuralCoders"...');
  const myTeams = await req('/teams/my', { headers: aaravHeaders });
  const neuralCoders = myTeams.teams.find(t => t.name === 'NeuralCoders');
  if (!neuralCoders) throw new Error('NeuralCoders team not found!');
  console.log(`✓ Found team "${neuralCoders.name}" (ID: ${neuralCoders._id})`);
  console.log(`  Competition: ${neuralCoders.competition.title}`);
  console.log(`  Current Members: ${neuralCoders.members.map(m => m.user.name).join(', ')}`);

  // Step 3: Run Skill-Gap Analysis
  console.log('\nStep 3: Running Skill-Gap Analysis...');
  const skillGapData = await req(`/teams/${neuralCoders._id}/skill-gap`, { headers: aaravHeaders });
  const gap = skillGapData.analysis;
  console.log(`✓ Coverage Percentage: ${gap.coveragePercentage}%`);
  console.log(`  Covered Skills (${gap.coveredCount}): ${gap.coveredSkills.map(s => s.name).join(', ')}`);
  console.log(`  MISSING SKILLS (${gap.missingCount}): ${gap.missingSkills.join(', ')}`);

  if (!gap.missingSkills.includes('Python') || !gap.missingSkills.includes('Machine Learning')) {
    throw new Error('Expected Python & Machine Learning to be missing!');
  }

  // Step 4: Fetch Teammate Recommendations
  console.log('\nStep 4: Requesting Teammate Recommendations...');
  const recsData = await req(`/teams/${neuralCoders._id}/recommendations`, { headers: aaravHeaders });
  console.log(`✓ Received ${recsData.recommendations.length} candidate recommendations.`);

  // Find Rohan Mehta in recommendations
  const rohanCandidate = recsData.recommendations.find(r => r.candidate.email === 'rohan@hackmate.dev');
  if (!rohanCandidate) throw new Error('Rohan Mehta not found in recommendations!');

  console.log(`✓ Found Demo Candidate: ${rohanCandidate.candidate.name}`);
  console.log(`  Matching Score: ${rohanCandidate.score}/100`);
  console.log(`  Missing Skills Covered: ${rohanCandidate.matchedMissingSkills.join(', ')}`);
  console.log(`  Factor Breakdown:`, rohanCandidate.breakdown);
  console.log(`  Explanation: "${rohanCandidate.explanation}"`);

  // Step 5: Send Invitation to Rohan Mehta
  console.log(`\nStep 5: Sending Invitation to ${rohanCandidate.candidate.name}...`);
  const inviteRes = await req('/invitations', {
    method: 'POST',
    headers: aaravHeaders,
    body: {
      teamId: neuralCoders._id,
      inviteeId: rohanCandidate.candidate._id,
      message: 'Hey Rohan, we need an ML specialist for Smart India AI Hackathon. Join us!',
    },
  });
  const invitationId = inviteRes.invitation._id;
  console.log(`✓ Invitation sent! Status: ${inviteRes.invitation.status} (ID: ${invitationId})`);

  // Step 6: Log in as Rohan Mehta (Invited Student)
  console.log('\nStep 6: Logging in as Rohan Mehta...');
  const rohanLogin = await req('/auth/login', {
    method: 'POST',
    body: { email: 'rohan@hackmate.dev', password: 'Student@123' },
  });
  const rohanToken = rohanLogin.token;
  const rohanUser = rohanLogin.user;
  console.log(`✓ Logged in as: ${rohanUser.name} (${rohanUser.email})`);

  const rohanHeaders = { Authorization: `Bearer ${rohanToken}` };

  // Step 7: Rohan checks invitations
  console.log('\nStep 7: Rohan checking received invitations...');
  const rohanInvs = await req('/invitations/my', { headers: rohanHeaders });
  const receivedInvite = rohanInvs.received.find(inv => inv._id === invitationId);
  if (!receivedInvite) throw new Error('Invitation not found in Rohan inbox!');
  console.log(`✓ Found pending invitation from team "${receivedInvite.team.name}" for "${receivedInvite.competition.title}"`);

  // Step 8: Rohan accepts invitation
  console.log('\nStep 8: Rohan accepting invitation...');
  const acceptRes = await req(`/invitations/${invitationId}/accept`, {
    method: 'PUT',
    headers: rohanHeaders,
  });
  console.log(`✓ ${acceptRes.message}`);

  // Step 9: Verify Rohan is added to team and re-run Skill-Gap Analysis
  console.log('\nStep 9: Re-evaluating Skill Gap for "NeuralCoders"...');
  const updatedTeam = await req(`/teams/${neuralCoders._id}`, { headers: aaravHeaders });
  const updatedMembers = updatedTeam.team.members.map(m => m.user.name);
  console.log(`✓ Updated Team Roster: ${updatedMembers.join(', ')}`);

  const newGapData = await req(`/teams/${neuralCoders._id}/skill-gap`, { headers: aaravHeaders });
  const newGap = newGapData.analysis;
  console.log(`✓ NEW Coverage Percentage: ${newGap.coveragePercentage}%`);
  console.log(`  Covered Count: ${newGap.coveredCount} / ${newGap.totalRequired}`);
  console.log(`  Missing Count: ${newGap.missingCount}`);
  console.log(`  Covered Skills: ${newGap.coveredSkills.map(s => `${s.name} (by ${s.contributors.join(', ')})`).join(', ')}`);

  console.log('\n====================================================');
  console.log('🎉 DEMO SCENARIO COMPLETED WITH 100% SUCCESS!');
  console.log('====================================================');
}

testDemoScenario().catch(err => {
  console.error('Demo test failed:', err.response?.data || err.message);
  process.exit(1);
});
