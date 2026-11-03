import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { competitionService, teamService } from '../services/api';
import Card from '../components/Card';
import Button from '../components/Button';
import Chip from '../components/Chip';
import Modal from '../components/Modal';
import SkillBadge from '../components/SkillBadge';
import EmptyState from '../components/EmptyState';
import SkeletonCard from '../components/SkeletonLoader';

const DOMAIN_OPTIONS = [
  'All',
  'Artificial Intelligence',
  'FinTech',
  'Healthcare',
  'Web3 & Cryptography',
  'Sustainability',
  'EdTech',
];

// Helper countdown component
const CountdownTimer = ({ targetDate }) => {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const calc = () => {
      const diff = new Date(targetDate).getTime() - new Date().getTime();
      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / 1000 / 60) % 60);
      const seconds = Math.floor((diff / 1000) % 60);
      setTimeLeft({ days, hours, minutes, seconds });
    };

    calc();
    const timer = setInterval(calc, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  return (
    <div className="countdown-box">
      <div className="countdown-item">
        <span className="countdown-digit">{timeLeft.days}</span>
        <span className="countdown-unit">Days</span>
      </div>
      <span className="countdown-sep">:</span>
      <div className="countdown-item">
        <span className="countdown-digit">{String(timeLeft.hours).padStart(2, '0')}</span>
        <span className="countdown-unit">Hours</span>
      </div>
      <span className="countdown-sep">:</span>
      <div className="countdown-item">
        <span className="countdown-digit">{String(timeLeft.minutes).padStart(2, '0')}</span>
        <span className="countdown-unit">Mins</span>
      </div>
      <span className="countdown-sep">:</span>
      <div className="countdown-item">
        <span className="countdown-digit" style={{ color: 'var(--color-primary)' }}>
          {String(timeLeft.seconds).padStart(2, '0')}
        </span>
        <span className="countdown-unit">Secs</span>
      </div>
    </div>
  );
};

const CompetitionDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [competitions, setCompetitions] = useState([]);
  const [selectedComp, setSelectedComp] = useState(null);
  const [registeredTeams, setRegisteredTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedDomain, setSelectedDomain] = useState('All');

  // Modal create team state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamDesc, setNewTeamDesc] = useState('');
  const [createLoading, setCreateLoading] = useState(false);

  // Join team state
  const [joinLoadingId, setJoinLoadingId] = useState(null);

  // Load competitions list
  const fetchCompetitions = async () => {
    try {
      setLoading(true);
      const res = await competitionService.getCompetitions({
        search,
        domain: selectedDomain === 'All' ? undefined : selectedDomain,
      });
      setCompetitions(res.data.competitions || []);
    } catch {
      showToast('Error loading competitions', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Load single competition detail if id param exists
  const fetchSingleCompetition = async (compId) => {
    try {
      setLoading(true);
      const res = await competitionService.getCompetitionById(compId);
      setSelectedComp(res.data.competition);
      setRegisteredTeams(res.data.teams || []);
    } catch {
      showToast('Competition not found', 'error');
      navigate('/competitions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchSingleCompetition(id);
    } else {
      fetchCompetitions();
      setSelectedComp(null);
    }
  }, [id, selectedDomain]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchCompetitions();
  };

  // Create team for current competition
  const handleCreateTeam = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast('Please sign in to create a team', 'info');
      navigate('/auth');
      return;
    }
    if (!newTeamName.trim()) {
      showToast('Please provide a team name', 'error');
      return;
    }

    try {
      setCreateLoading(true);
      const res = await teamService.createTeam({
        name: newTeamName.trim(),
        competitionId: selectedComp._id,
        description: newTeamDesc.trim(),
      });

      showToast(`Team "${res.data.team.name}" created!`, 'success');
      setShowCreateModal(false);
      setNewTeamName('');
      setNewTeamDesc('');

      // Redirect directly to Skill-Gap page for newly created team!
      navigate(`/skill-gap?teamId=${res.data.team._id}`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not create team', 'error');
    } finally {
      setCreateLoading(false);
    }
  };

  // Join team directly
  const handleJoinTeam = async (teamId) => {
    if (!isAuthenticated) {
      showToast('Please sign in to join a team', 'info');
      navigate('/auth');
      return;
    }

    try {
      setJoinLoadingId(teamId);
      const res = await teamService.joinTeam(teamId);
      showToast(res.data.message || 'Joined team!', 'success');
      if (id) fetchSingleCompetition(id);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to join team', 'error');
    } finally {
      setJoinLoadingId(null);
    }
  };

  // -------------------------------------------------------------
  // DETAIL VIEW (When an ID is specified)
  // -------------------------------------------------------------
  if (id && selectedComp) {
    const isUserInAnyTeam = registeredTeams.some(team =>
      team.members?.some(m => m.user?._id === user?._id || m.user === user?._id)
    );

    return (
      <div className="comp-detail-page animate-fade-in">
        {/* Back Link */}
        <Link to="/competitions" className="back-link">
          ← Back to All Competitions
        </Link>

        {/* Hero Card */}
        <div className="comp-hero-card">
          <div className="comp-hero-content">
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12 }}>
              <span className="chip chip-primary">{selectedComp.domain}</span>
              <span className="chip chip-neutral">Organizer: {selectedComp.organizer}</span>
            </div>

            <h1 className="comp-detail-title">{selectedComp.title}</h1>
            <p className="comp-detail-desc">{selectedComp.description}</p>

            <div className="comp-meta-row">
              <div className="meta-pill">
                <span className="meta-label">Prize Pool</span>
                <span className="meta-value" style={{ color: 'var(--color-primary)' }}>{selectedComp.prizePool}</span>
              </div>
              <div className="meta-pill">
                <span className="meta-label">Team Limit</span>
                <span className="meta-value">{selectedComp.teamSize?.min} – {selectedComp.teamSize?.max} members</span>
              </div>
              <div className="meta-pill">
                <span className="meta-label">Registered Teams</span>
                <span className="meta-value">{registeredTeams.length} active</span>
              </div>
            </div>
          </div>

          {/* Countdown & Action Card */}
          <div className="comp-countdown-card">
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Registration Closes In
            </span>
            <CountdownTimer targetDate={selectedComp.deadline} />

            <div style={{ marginTop: 20, width: '100%' }}>
              <Button
                variant="primary"
                size="lg"
                style={{ width: '100%' }}
                onClick={() => setShowCreateModal(true)}
              >
                + Form / Register Team
              </Button>
            </div>
          </div>
        </div>

        {/* Requirements & Skills Section */}
        <div className="comp-sections-grid">
          {/* Required Tech Stack */}
          <Card title="Required Technical Competencies" subtitle="Teammates with these skills are vital for winning score">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 12 }}>
              {selectedComp.requiredSkills?.map((skill, index) => (
                <Chip key={index} variant="primary" style={{ fontSize: '0.9rem', padding: '8px 16px' }}>
                  ★ {skill}
                </Chip>
              ))}
            </div>

            <div style={{ marginTop: 24, padding: '16px', background: 'var(--bg-surface-secondary)', borderRadius: 'var(--radius-md)' }}>
              <h4 style={{ fontSize: '0.92rem', fontWeight: 700, marginBottom: 4 }}>Skill-Gap Coverage Guarantee</h4>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                HackMate checks every candidate student against these {selectedComp.requiredSkills?.length} competencies. If your team is missing any of them, our algorithm prioritizes candidates proficient in those exact missing skills.
              </p>
            </div>
          </Card>

          {/* Registered Teams List */}
          <Card
            title={`Teams in this Hackathon (${registeredTeams.length})`}
            subtitle="Collaborate or view existing squads"
          >
            {registeredTeams.length === 0 ? (
              <EmptyState
                icon="👥"
                title="Be the First Team!"
                description="No teams registered yet. Create your squad and start recruiting teammates."
                actionLabel="Create First Team"
                onAction={() => setShowCreateModal(true)}
              />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {registeredTeams.map((team) => {
                  const isFull = team.members?.length >= (selectedComp.teamSize?.max || 4);
                  const isMember = team.members?.some(m => m.user?._id === user?._id || m.user === user?._id);

                  return (
                    <div key={team._id} className="team-entry-row">
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <h4 style={{ fontSize: '1.05rem', fontWeight: 800 }}>{team.name}</h4>
                          <span className={`chip ${isFull ? 'chip-neutral' : 'chip-matched'}`} style={{ fontSize: '0.72rem', padding: '2px 8px' }}>
                            {isFull ? 'Full' : 'Recruiting'}
                          </span>
                          <span style={{ fontSize: '0.78rem', color: 'var(--text-tertiary)' }}>
                            ({team.members?.length} / {selectedComp.teamSize?.max})
                          </span>
                        </div>

                        {team.description && (
                          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                            {team.description}
                          </p>
                        )}

                        {/* Member avatars */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8 }}>
                          {team.members?.map((m, idx) => (
                            <img
                              key={idx}
                              src={m.user?.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(m.user?.name || 'Hacker')}`}
                              alt={m.user?.name}
                              title={`${m.user?.name} (${m.role})`}
                              style={{ width: 26, height: 26, borderRadius: '50%', background: 'var(--bg-surface)' }}
                            />
                          ))}
                        </div>
                      </div>

                      {/* Team Actions */}
                      <div>
                        {isMember ? (
                          <Link to={`/skill-gap?teamId=${team._id}`}>
                            <Button variant="primary" size="sm">
                              Skill-Gap Analysis ⚡
                            </Button>
                          </Link>
                        ) : !isFull && !isUserInAnyTeam ? (
                          <Button
                            variant="secondary"
                            size="sm"
                            loading={joinLoadingId === team._id}
                            onClick={() => handleJoinTeam(team._id)}
                          >
                            Join Team
                          </Button>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>

        {/* Create Team Modal */}
        <Modal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          title={`Register Team for ${selectedComp.title}`}
          subtitle="You will be designated as Team Leader."
        >
          <form onSubmit={handleCreateTeam}>
            <div className="form-group">
              <label className="form-label">Team Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. NeuralCoders, AlgoCrafters"
                className="input-field"
                value={newTeamName}
                onChange={(e) => setNewTeamName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Team Pitch / Project Idea (Optional)</label>
              <textarea
                rows="3"
                placeholder="Briefly state your vision or project direction..."
                className="input-field"
                value={newTeamDesc}
                onChange={(e) => setNewTeamDesc(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
              <Button type="button" variant="secondary" onClick={() => setShowCreateModal(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" loading={createLoading}>
                Create Team & Run Skill Gap →
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    );
  }

  // -------------------------------------------------------------
  // LIST VIEW (Competitions Gallery)
  // -------------------------------------------------------------
  return (
    <div className="comp-list-page animate-fade-in">
      {/* Page Header */}
      <div className="page-header">
        <h1 className="page-title">Hackathon Competitions</h1>
        <p className="page-subtitle">Discover top challenges, check required skill stacks, and match with team candidates.</p>
      </div>

      {/* Filter Bar & Search */}
      <div className="comp-filter-bar">
        {/* Domain Filter Pills */}
        <div className="domain-pills-row">
          {DOMAIN_OPTIONS.map((domain) => (
            <button
              key={domain}
              type="button"
              className={`domain-pill ${selectedDomain === domain ? 'active' : ''}`}
              onClick={() => setSelectedDomain(domain)}
            >
              {domain}
            </button>
          ))}
        </div>

        {/* Search form */}
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: 10, minWidth: 260 }}>
          <input
            type="text"
            placeholder="Search by title, organizer..."
            className="input-field"
            style={{ padding: '10px 16px' }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Button type="submit" variant="secondary" size="sm">Search</Button>
        </form>
      </div>

      {/* Competitions Grid */}
      {loading ? (
        <div className="grid-3">
          <SkeletonCard height={280} count={3} />
        </div>
      ) : competitions.length === 0 ? (
        <EmptyState
          icon="🏆"
          title="No competitions match your filter"
          description="Try selecting 'All' domains or resetting your search keyword."
          actionLabel="Show All Competitions"
          onAction={() => { setSelectedDomain('All'); setSearch(''); }}
        />
      ) : (
        <div className="grid-3">
          {competitions.map((comp) => (
            <Card key={comp._id} className="competition-card animate-slide-up">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <span className="chip chip-primary" style={{ fontSize: '0.75rem' }}>
                  {comp.domain || 'Tech'}
                </span>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-primary)' }}>
                  {comp.prizePool}
                </span>
              </div>

              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: 6, lineHeight: 1.25 }}>
                {comp.title}
              </h3>

              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: 16, height: 42, overflow: 'hidden' }}>
                {comp.description}
              </p>

              {/* Required Skills Chips */}
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', marginBottom: 6 }}>
                  Required Skills:
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {(comp.requiredSkills || []).slice(0, 4).map((s, idx) => (
                    <span key={idx} className="chip chip-neutral" style={{ fontSize: '0.72rem', padding: '3px 9px' }}>
                      {s}
                    </span>
                  ))}
                  {(comp.requiredSkills || []).length > 4 && (
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)', alignSelf: 'center' }}>
                      +{comp.requiredSkills.length - 4}
                    </span>
                  )}
                </div>
              </div>

              {/* Footer row: Teams & Countdown */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 14, borderTop: '1px solid var(--border-subtle)', marginBottom: 16 }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  👥 <strong>{comp.teamCount || 0}</strong> registered teams
                </span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>
                  Max: <strong>{comp.teamSize?.max}</strong> members
                </span>
              </div>

              <Link to={`/competitions/${comp._id}`} style={{ width: '100%' }}>
                <Button variant="primary" size="md" style={{ width: '100%' }}>
                  View Hackathon & Form Team →
                </Button>
              </Link>
            </Card>
          ))}
        </div>
      )}

      <style>{`
        .comp-filter-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 28px;
          flex-wrap: wrap;
        }
        .domain-pills-row {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }
        .domain-pill {
          padding: 8px 16px;
          border-radius: var(--radius-pill);
          background: var(--bg-surface-secondary);
          color: var(--text-secondary);
          font-size: 0.82rem;
          font-weight: 600;
          border: 1px solid var(--border-subtle);
          transition: all var(--transition-fast);
        }
        .domain-pill:hover {
          background: var(--border-medium);
          color: var(--text-primary);
        }
        .domain-pill.active {
          background: var(--color-primary);
          color: #FFF;
          box-shadow: var(--shadow-glow);
        }
        .competition-card {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }
        .back-link {
          display: inline-flex;
          font-size: 0.88rem;
          font-weight: 700;
          color: var(--color-primary);
          margin-bottom: 16px;
          transition: transform var(--transition-fast);
        }
        .back-link:hover {
          transform: translateX(-4px);
        }
        .comp-hero-card {
          background: var(--bg-surface);
          border-radius: var(--radius-xl);
          padding: 36px;
          border: 1px solid var(--border-subtle);
          box-shadow: var(--shadow-md);
          display: grid;
          grid-template-columns: 1fr 340px;
          gap: 36px;
          margin-bottom: 32px;
        }
        @media (max-width: 991px) {
          .comp-hero-card {
            grid-template-columns: 1fr;
          }
        }
        .comp-detail-title {
          font-size: 2.2rem;
          font-weight: 800;
          letter-spacing: -0.03em;
          color: var(--text-primary);
          line-height: 1.2;
          margin-bottom: 12px;
        }
        .comp-detail-desc {
          font-size: 1rem;
          color: var(--text-secondary);
          line-height: 1.6;
          margin-bottom: 24px;
        }
        .comp-meta-row {
          display: flex;
          gap: 16px;
          flex-wrap: wrap;
        }
        .meta-pill {
          background: var(--bg-surface-secondary);
          padding: 8px 16px;
          border-radius: var(--radius-md);
          display: flex;
          flex-direction: column;
        }
        .meta-label {
          font-size: 0.72rem;
          color: var(--text-tertiary);
          font-weight: 600;
          text-transform: uppercase;
        }
        .meta-value {
          font-size: 1.05rem;
          font-weight: 800;
          color: var(--text-primary);
        }
        .comp-countdown-card {
          background: var(--bg-surface-secondary);
          border-radius: var(--radius-lg);
          padding: 24px;
          border: 1px solid var(--border-subtle);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
        }
        .countdown-box {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-top: 14px;
        }
        .countdown-item {
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .countdown-digit {
          font-size: 1.8rem;
          font-weight: 900;
          line-height: 1;
          color: var(--text-primary);
        }
        .countdown-unit {
          font-size: 0.7rem;
          color: var(--text-tertiary);
          text-transform: uppercase;
          margin-top: 4px;
          font-weight: 600;
        }
        .countdown-sep {
          font-size: 1.4rem;
          font-weight: 800;
          color: var(--text-tertiary);
          margin-top: -12px;
        }
        .comp-sections-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
        }
        @media (max-width: 860px) {
          .comp-sections-grid {
            grid-template-columns: 1fr;
          }
        }
        .team-entry-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 14px 18px;
          background: var(--bg-surface-secondary);
          border-radius: var(--radius-md);
          gap: 14px;
        }
      `}</style>
    </div>
  );
};

export default CompetitionDetailsPage;
