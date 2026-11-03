import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { teamService, invitationService } from '../services/api';
import Card from '../components/Card';
import Button from '../components/Button';
import Chip from '../components/Chip';
import Modal from '../components/Modal';
import ProgressRing from '../components/ProgressRing';
import SkillBadge from '../components/SkillBadge';
import EmptyState from '../components/EmptyState';
import SkeletonCard from '../components/SkeletonLoader';

const ROLE_OPTIONS = [
  'All Roles',
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'ML / AI Engineer',
  'UI/UX Designer',
  'DevOps / Cloud Engineer',
  'Data Analyst',
];

const AVAILABILITY_OPTIONS = [
  'All Schedules',
  'Weekends',
  'Weekdays',
  'Flexible',
];

const RecommendationsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const teamIdParam = searchParams.get('teamId');
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [teams, setTeams] = useState([]);
  const [selectedTeamId, setSelectedTeamId] = useState(teamIdParam || '');
  const [recommendations, setRecommendations] = useState([]);
  const [teamMeta, setTeamMeta] = useState(null);
  const [loading, setLoading] = useState(true);

  // Filters
  const [roleFilter, setRoleFilter] = useState('All Roles');
  const [availFilter, setAvailFilter] = useState('All Schedules');
  const [minScore, setMinScore] = useState(0);

  // View Profile Modal
  const [selectedCandidate, setSelectedCandidate] = useState(null);

  // Send Invite Modal
  const [inviteModalCandidate, setInviteModalCandidate] = useState(null);
  const [inviteMessage, setInviteMessage] = useState('');
  const [sendingInvite, setSendingInvite] = useState(false);
  const [invitedCandidateIds, setInvitedCandidateIds] = useState(new Set());

  // 1. Fetch user teams
  useEffect(() => {
    const fetchTeams = async () => {
      try {
        const res = await teamService.getMyTeams();
        const myTeams = res.data.teams || [];
        setTeams(myTeams);

        if (myTeams.length > 0) {
          const initialId = teamIdParam && myTeams.some(t => t._id === teamIdParam)
            ? teamIdParam
            : myTeams[0]._id;
          setSelectedTeamId(initialId);
        } else {
          setLoading(false);
        }
      } catch {
        showToast('Error loading teams', 'error');
        setLoading(false);
      }
    };

    fetchTeams();
  }, []);

  // 2. Fetch recommendations whenever team or filters change
  const fetchRecs = async () => {
    if (!selectedTeamId) return;

    try {
      setLoading(true);
      const params = {
        role: roleFilter === 'All Roles' ? '' : roleFilter,
        availability: availFilter === 'All Schedules' ? '' : availFilter,
        minScore,
      };

      const res = await teamService.getRecommendations(selectedTeamId, params);
      setRecommendations(res.data.recommendations || []);
      setTeamMeta(res.data.team);
    } catch (err) {
      showToast(err.response?.data?.message || 'Error calculating teammate recommendations', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecs();
  }, [selectedTeamId, roleFilter, availFilter, minScore]);

  const handleTeamChange = (newId) => {
    setSelectedTeamId(newId);
    setSearchParams({ teamId: newId });
  };

  // Open invite modal
  const openInviteModal = (candidate) => {
    setInviteModalCandidate(candidate);
    setInviteMessage(`Hey ${candidate.name}, we loved your profile and would like to invite you to our team "${teamMeta?.name}"!`);
  };

  // Send invitation
  const handleSendInvite = async (e) => {
    e.preventDefault();
    if (!inviteModalCandidate) return;

    try {
      setSendingInvite(true);
      const res = await invitationService.sendInvitation({
        teamId: selectedTeamId,
        inviteeId: inviteModalCandidate._id,
        message: inviteMessage,
      });

      showToast(res.data.message || `Invitation sent to ${inviteModalCandidate.name}!`, 'success');
      setInvitedCandidateIds(prev => new Set([...prev, inviteModalCandidate._id]));
      setInviteModalCandidate(null);
      setInviteMessage('');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not send invitation', 'error');
    } finally {
      setSendingInvite(false);
    }
  };

  return (
    <div className="recommendations-page animate-fade-in">
      {/* Page Header */}
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <span className="chip chip-primary" style={{ padding: '3px 10px' }}>Ranked Match</span>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-tertiary)', fontWeight: 600 }}>Complementary Discovery</span>
          </div>
          <h1 className="page-title">Teammate Recommendations</h1>
          <p className="page-subtitle">
            Students ranked by missing skill coverage, competition relevance, interest synergy, and availability.
          </p>
        </div>

        {/* Team Selector Dropdown */}
        {teams.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Matching for:</span>
            <select
              className="input-field"
              style={{ width: 'auto', padding: '10px 18px', fontWeight: 700 }}
              value={selectedTeamId}
              onChange={(e) => handleTeamChange(e.target.value)}
            >
              {teams.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.name} ({t.members?.length}/{t.competition?.teamSize?.max || 4})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {teams.length === 0 ? (
        <EmptyState
          icon="👥"
          title="No Teams Found"
          description="Create or join a team first to find complementary teammates who fill your team's skill gaps."
          actionLabel="Browse Competitions"
          onAction={() => navigate('/competitions')}
        />
      ) : (
        <>
          {/* Filter Bar */}
          <Card className="filter-controls-card">
            <div className="filter-controls-grid">
              {/* Role Filter */}
              <div className="filter-item">
                <label className="filter-label">Filter by Role</label>
                <select
                  className="input-field"
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                >
                  {ROLE_OPTIONS.map((role) => (
                    <option key={role} value={role}>{role}</option>
                  ))}
                </select>
              </div>

              {/* Availability Filter */}
              <div className="filter-item">
                <label className="filter-label">Availability</label>
                <select
                  className="input-field"
                  value={availFilter}
                  onChange={(e) => setAvailFilter(e.target.value)}
                >
                  {AVAILABILITY_OPTIONS.map((avail) => (
                    <option key={avail} value={avail}>{avail}</option>
                  ))}
                </select>
              </div>

              {/* Min Score Slider */}
              <div className="filter-item">
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <label className="filter-label">Min Match Score</label>
                  <span style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--color-primary)' }}>
                    {minScore}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="90"
                  step="5"
                  value={minScore}
                  onChange={(e) => setMinScore(Number(e.target.value))}
                  style={{ accentColor: 'var(--color-primary)', marginTop: 8 }}
                />
              </div>

              {/* Quick Reset */}
              <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                <Button
                  variant="secondary"
                  size="sm"
                  style={{ width: '100%' }}
                  onClick={() => { setRoleFilter('All Roles'); setAvailFilter('All Schedules'); setMinScore(0); }}
                >
                  Reset Filters
                </Button>
              </div>
            </div>
          </Card>

          {/* Results Summary Bar */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '24px 0 16px 0', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <span style={{ fontSize: '0.92rem', fontWeight: 800 }}>
                {recommendations.length} Candidates Recommended
              </span>
              <span style={{ fontSize: '0.82rem', color: 'var(--text-tertiary)', marginLeft: 8 }}>
                for {teamMeta?.name} ({teamMeta?.competitionTitle})
              </span>
            </div>

            <Link to={`/skill-gap?teamId=${selectedTeamId}`}>
              <Button variant="ghost" size="sm" icon="⚡">
                View Team Skill-Gap Analysis →
              </Button>
            </Link>
          </div>

          {/* Candidates Cards Grid */}
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <SkeletonCard height={200} count={3} />
            </div>
          ) : recommendations.length === 0 ? (
            <EmptyState
              icon="🎯"
              title="No candidates match your current filters"
              description="Try lowering the minimum score or expanding role and schedule selections."
              actionLabel="Reset Filters"
              onAction={() => { setRoleFilter('All Roles'); setAvailFilter('All Schedules'); setMinScore(0); }}
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {recommendations.map((item, index) => {
                const { candidate, score, breakdown, matchedMissingSkills, explanation } = item;
                const isAlreadyInvited = invitedCandidateIds.has(candidate._id);

                return (
                  <Card key={candidate._id} className="rec-candidate-card animate-slide-up" style={{ animationDelay: `${index * 0.05}s` }}>
                    <div className="rec-card-layout">
                      {/* Left: Avatar & Candidate Info */}
                      <div className="rec-info-col">
                        <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                          <img
                            src={candidate.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(candidate.name)}`}
                            alt={candidate.name}
                            className="candidate-avatar"
                          />
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                              <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>{candidate.name}</h3>
                              <span className="chip chip-neutral" style={{ padding: '2px 8px', fontSize: '0.72rem' }}>
                                #{index + 1} Best Match
                              </span>
                            </div>

                            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                              {candidate.college} • {candidate.year} • {candidate.branch}
                            </p>

                            {/* Preferred Roles */}
                            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
                              {(candidate.preferredRoles || []).map((r, i) => (
                                <span key={i} className="chip chip-neutral" style={{ fontSize: '0.72rem', padding: '2px 8px' }}>
                                  {r}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Matched Missing Skills Callout */}
                        {matchedMissingSkills.length > 0 && (
                          <div className="matched-missing-callout">
                            <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--color-matched-text)', textTransform: 'uppercase' }}>
                              ⚡ Fills Team Missing Gap:
                            </span>
                            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
                              {matchedMissingSkills.map((s, idx) => (
                                <Chip key={idx} variant="matched" style={{ fontSize: '0.8rem', padding: '4px 10px' }}>
                                  ✓ {s}
                                </Chip>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Human Explanation Box */}
                        <div className="explanation-box">
                          <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>Why recommended: </span>
                          <span style={{ color: 'var(--text-secondary)' }}>{explanation}</span>
                        </div>

                        {/* Candidate Skills List */}
                        <div style={{ marginTop: 12 }}>
                          <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', marginBottom: 6 }}>
                            Technical Skills:
                          </div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                            {(candidate.skills || []).map((s, idx) => (
                              <SkillBadge key={idx} skill={s} />
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Right: Score Ring & 4-Factor Breakdown & Action */}
                      <div className="rec-score-col">
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                          <ProgressRing
                            percentage={score}
                            size={100}
                            strokeWidth={9}
                            sublabel="Fit"
                            colorScheme={score >= 80 ? 'matched' : score >= 50 ? 'auto' : 'missing'}
                          />
                          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-tertiary)', marginTop: 4 }}>
                            COMPATIBILITY
                          </span>
                        </div>

                        {/* 4-Factor Breakdown Bars */}
                        <div className="factors-breakdown">
                          <div className="factor-row">
                            <span className="factor-title">Missing Skills (50%)</span>
                            <span className="factor-percent">{breakdown.missingSkillCoverage}%</span>
                          </div>
                          <div className="factor-track">
                            <div className="factor-fill" style={{ width: `${breakdown.missingSkillCoverage}%`, background: '#10B981' }} />
                          </div>

                          <div className="factor-row">
                            <span className="factor-title">Relevance (25%)</span>
                            <span className="factor-percent">{breakdown.competitionSkillRelevance}%</span>
                          </div>
                          <div className="factor-track">
                            <div className="factor-fill" style={{ width: `${breakdown.competitionSkillRelevance}%`, background: 'var(--color-primary)' }} />
                          </div>

                          <div className="factor-row">
                            <span className="factor-title">Interests (15%)</span>
                            <span className="factor-percent">{breakdown.interestCompatibility}%</span>
                          </div>
                          <div className="factor-track">
                            <div className="factor-fill" style={{ width: `${breakdown.interestCompatibility}%`, background: '#3B82F6' }} />
                          </div>

                          <div className="factor-row">
                            <span className="factor-title">Availability (10%)</span>
                            <span className="factor-percent">{breakdown.availability}%</span>
                          </div>
                          <div className="factor-track">
                            <div className="factor-fill" style={{ width: `${breakdown.availability}%`, background: '#F59E0B' }} />
                          </div>
                        </div>

                        {/* Actions */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%', marginTop: 8 }}>
                          <Button
                            variant={isAlreadyInvited ? 'secondary' : 'primary'}
                            size="md"
                            disabled={isAlreadyInvited}
                            onClick={() => openInviteModal(candidate)}
                          >
                            {isAlreadyInvited ? '✓ Invitation Sent' : 'Send Invitation ✉️'}
                          </Button>

                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedCandidate(candidate)}
                          >
                            View Full Profile
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Candidate Profile Details Modal */}
      <Modal
        isOpen={!!selectedCandidate}
        onClose={() => setSelectedCandidate(null)}
        title={selectedCandidate?.name || 'Candidate Profile'}
        subtitle={`${selectedCandidate?.college} • ${selectedCandidate?.year}`}
      >
        {selectedCandidate && (
          <div>
            <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: 20 }}>
              <img
                src={selectedCandidate.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(selectedCandidate.name)}`}
                alt={selectedCandidate.name}
                style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--bg-surface-secondary)' }}
              />
              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>{selectedCandidate.name}</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  {selectedCandidate.branch} • {selectedCandidate.college}
                </p>
                <p style={{ fontSize: '0.82rem', color: 'var(--color-matched-text)', fontWeight: 600, marginTop: 2 }}>
                  Available: {selectedCandidate.availability?.type} (~{selectedCandidate.availability?.hoursPerWeek} hrs/week)
                </p>
              </div>
            </div>

            {selectedCandidate.bio && (
              <div style={{ marginBottom: 18 }}>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', marginBottom: 4 }}>
                  Bio
                </div>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  "{selectedCandidate.bio}"
                </p>
              </div>
            )}

            <div style={{ marginBottom: 18 }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', marginBottom: 8 }}>
                Skills & Proficiency
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {(selectedCandidate.skills || []).map((s, idx) => (
                  <SkillBadge key={idx} skill={s} />
                ))}
              </div>
            </div>

            <div style={{ marginBottom: 18 }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', marginBottom: 8 }}>
                Domain Interests
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {(selectedCandidate.interests || []).map((int, idx) => (
                  <span key={idx} className="chip chip-neutral" style={{ fontSize: '0.78rem' }}>
                    ★ {int}
                  </span>
                ))}
              </div>
            </div>

            <div style={{ padding: '12px 16px', background: 'var(--bg-surface-secondary)', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                Past Hackathons: <strong>{selectedCandidate.experience?.hackathonsAttended || 0}</strong>
              </span>
              {selectedCandidate.experience?.githubUrl && (
                <a
                  href={selectedCandidate.experience.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{ fontSize: '0.82rem', color: 'var(--color-primary)', fontWeight: 700 }}
                >
                  GitHub Profile ↗
                </a>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 24 }}>
              <Button variant="secondary" onClick={() => setSelectedCandidate(null)}>
                Close
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  const cand = selectedCandidate;
                  setSelectedCandidate(null);
                  openInviteModal(cand);
                }}
              >
                Send Invitation ✉️
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Send Invitation Modal */}
      <Modal
        isOpen={!!inviteModalCandidate}
        onClose={() => setInviteModalCandidate(null)}
        title={`Invite ${inviteModalCandidate?.name} to Team`}
        subtitle={`Sending invitation on behalf of "${teamMeta?.name}".`}
      >
        {inviteModalCandidate && (
          <form onSubmit={handleSendInvite}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '12px 16px', background: 'var(--bg-surface-secondary)', borderRadius: 'var(--radius-md)', marginBottom: 16 }}>
              <img
                src={inviteModalCandidate.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(inviteModalCandidate.name)}`}
                alt={inviteModalCandidate.name}
                style={{ width: 40, height: 40, borderRadius: '50%' }}
              />
              <div>
                <div style={{ fontWeight: 800, fontSize: '0.95rem' }}>{inviteModalCandidate.name}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  {inviteModalCandidate.college} • {inviteModalCandidate.preferredRoles?.join(', ')}
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Personalized Invitation Message</label>
              <textarea
                rows="4"
                required
                className="input-field"
                value={inviteMessage}
                onChange={(e) => setInviteMessage(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
              <Button type="button" variant="secondary" onClick={() => setInviteModalCandidate(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" loading={sendingInvite}>
                Send Official Invitation →
              </Button>
            </div>
          </form>
        )}
      </Modal>

      <style>{`
        .filter-controls-card {
          padding: 20px 24px;
        }
        .filter-controls-grid {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr 140px;
          gap: 18px;
        }
        @media (max-width: 900px) {
          .filter-controls-grid {
            grid-template-columns: 1fr 1fr;
          }
        }
        @media (max-width: 580px) {
          .filter-controls-grid {
            grid-template-columns: 1fr;
          }
        }
        .filter-label {
          font-size: 0.8rem;
          font-weight: 700;
          color: var(--text-tertiary);
          text-transform: uppercase;
          margin-bottom: 6px;
          display: block;
        }
        .rec-candidate-card {
          padding: 24px 28px;
        }
        .rec-card-layout {
          display: grid;
          grid-template-columns: 1fr 280px;
          gap: 32px;
          align-items: center;
        }
        @media (max-width: 991px) {
          .rec-card-layout {
            grid-template-columns: 1fr;
          }
        }
        .candidate-avatar {
          width: 54px;
          height: 54px;
          border-radius: 50%;
          background: var(--bg-surface-secondary);
          border: 2px solid var(--border-medium);
        }
        .matched-missing-callout {
          margin-top: 12px;
          padding: 10px 14px;
          border-radius: var(--radius-md);
          background-color: var(--color-matched-bg);
          border: 1px solid var(--color-matched-border);
        }
        .explanation-box {
          margin-top: 12px;
          padding: 10px 14px;
          background: var(--bg-surface-secondary);
          border-radius: var(--radius-md);
          font-size: 0.84rem;
          line-height: 1.5;
        }
        .rec-score-col {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          padding-left: 20px;
          border-left: 1px solid var(--border-subtle);
        }
        @media (max-width: 991px) {
          .rec-score-col {
            padding-left: 0;
            border-left: none;
            border-top: 1px solid var(--border-subtle);
            padding-top: 20px;
          }
        }
        .factors-breakdown {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .factor-row {
          display: flex;
          justify-content: space-between;
          font-size: 0.72rem;
          font-weight: 600;
          color: var(--text-secondary);
        }
        .factor-percent {
          font-weight: 800;
          color: var(--text-primary);
        }
        .factor-track {
          width: 100%;
          height: 5px;
          background: var(--bg-surface-secondary);
          border-radius: var(--radius-pill);
          overflow: hidden;
        }
        .factor-fill {
          height: 100%;
          border-radius: var(--radius-pill);
          transition: width 0.6s ease;
        }
      `}</style>
    </div>
  );
};

export default RecommendationsPage;
