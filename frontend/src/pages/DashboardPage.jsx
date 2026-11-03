import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { teamService, competitionService, invitationService } from '../services/api';
import Card from '../components/Card';
import Button from '../components/Button';
import Chip from '../components/Chip';
import SkillBadge from '../components/SkillBadge';
import EmptyState from '../components/EmptyState';
import SkeletonCard, { SkeletonProfile } from '../components/SkeletonLoader';

const DashboardPage = () => {
  const { user, refreshInvitesCount } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [myTeams, setMyTeams] = useState([]);
  const [competitions, setCompetitions] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [teamsRes, compsRes, invsRes] = await Promise.all([
        teamService.getMyTeams(),
        competitionService.getCompetitions(),
        invitationService.getMyInvitations(),
      ]);

      setMyTeams(teamsRes.data.teams || []);
      setCompetitions((compsRes.data.competitions || []).slice(0, 4));
      setInvitations(invsRes.data.received || []);
    } catch (err) {
      showToast('Error loading dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Accept invitation
  const handleAcceptInvite = async (inviteId) => {
    try {
      setActionLoadingId(inviteId);
      const res = await invitationService.acceptInvitation(inviteId);
      showToast(res.data.message || 'Invitation accepted! You have joined the team.', 'success');
      // Refresh dashboard & notification badge
      await fetchDashboardData();
      await refreshInvitesCount();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to accept invitation', 'error');
    } finally {
      setActionLoadingId(null);
    }
  };

  // Reject invitation
  const handleRejectInvite = async (inviteId) => {
    try {
      setActionLoadingId(inviteId);
      await invitationService.rejectInvitation(inviteId);
      showToast('Invitation declined', 'info');
      await fetchDashboardData();
      await refreshInvitesCount();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to decline invitation', 'error');
    } finally {
      setActionLoadingId(null);
    }
  };

  const pendingInvites = invitations.filter((inv) => inv.status === 'pending');

  return (
    <div className="dashboard-page animate-fade-in">
      {/* Page Header */}
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 className="page-title">Welcome back, {user?.name?.split(' ')[0] || 'Hacker'} 👋</h1>
          <p className="page-subtitle">Here is what is happening with your teams and hackathons today.</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link to="/competitions">
            <Button variant="secondary" size="md">Browse Competitions</Button>
          </Link>
          <Link to="/competitions">
            <Button variant="primary" size="md">+ Create Team</Button>
          </Link>
        </div>
      </div>

      {/* Quick Metrics Bar */}
      <div className="dashboard-metrics-grid">
        <div className="metric-card">
          <span className="metric-icon">👥</span>
          <div>
            <div className="metric-val">{myTeams.length}</div>
            <div className="metric-title">Active Teams</div>
          </div>
        </div>

        <div className="metric-card">
          <span className="metric-icon" style={{ backgroundColor: pendingInvites.length > 0 ? 'var(--color-primary-tint)' : 'var(--bg-surface-secondary)' }}>
            🔔
          </span>
          <div>
            <div className="metric-val" style={{ color: pendingInvites.length > 0 ? 'var(--color-primary)' : 'inherit' }}>
              {pendingInvites.length}
            </div>
            <div className="metric-title">Pending Invitations</div>
          </div>
        </div>

        <div className="metric-card">
          <span className="metric-icon">🏆</span>
          <div>
            <div className="metric-val">{competitions.length}</div>
            <div className="metric-title">Open Competitions</div>
          </div>
        </div>

        <div className="metric-card">
          <span className="metric-icon">⚡</span>
          <div>
            <div className="metric-val">{user?.skills?.length || 0}</div>
            <div className="metric-title">Skills in Profile</div>
          </div>
        </div>
      </div>

      {/* Main Grid: Left Profile + Invites, Right Teams + Competitions */}
      <div className="dashboard-layout">
        {/* LEFT COLUMN: Profile Card & Pending Invitations */}
        <div className="dashboard-col-left">
          {/* Profile Card */}
          {loading ? (
            <SkeletonProfile />
          ) : (
            <Card className="profile-summary-card">
              <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: 16 }}>
                <img
                  src={user?.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(user?.name || 'User')}`}
                  alt={user?.name}
                  className="profile-avatar-lg"
                />
                <div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>{user?.name}</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    {user?.college || 'Student'} • {user?.year || '3rd Year'}
                  </p>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>
                    {user?.branch || 'Computer Science'}
                  </p>
                </div>
              </div>

              {user?.bio && (
                <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: 16 }}>
                  "{user.bio}"
                </p>
              )}

              {/* Skills */}
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-tertiary)', marginBottom: 8, textTransform: 'uppercase' }}>
                  Top Skills
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {(user?.skills || []).slice(0, 6).map((skill, i) => (
                    <SkillBadge key={i} skill={skill} showProficiency={true} />
                  ))}
                  {(user?.skills || []).length === 0 && (
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-tertiary)' }}>No skills added</span>
                  )}
                </div>
              </div>

              {/* Availability tag */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: 'var(--bg-surface-secondary)', borderRadius: 'var(--radius-md)', marginBottom: 16 }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Availability</span>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--color-matched-text)' }}>
                  {user?.availability?.type || 'Weekends'} (~{user?.availability?.hoursPerWeek || 15} hrs/wk)
                </span>
              </div>

              <Link to="/profile">
                <Button variant="outline" size="sm" style={{ width: '100%' }}>
                  Edit Full Profile ✎
                </Button>
              </Link>
            </Card>
          )}

          {/* Pending Invitations Box */}
          <div id="invitations" style={{ marginTop: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Team Invitations</h3>
              <span className="chip chip-primary">{pendingInvites.length} pending</span>
            </div>

            {loading ? (
              <SkeletonCard height={120} count={2} />
            ) : pendingInvites.length === 0 ? (
              <Card style={{ textAlign: 'center', padding: '24px 16px' }}>
                <span style={{ fontSize: '1.8rem', display: 'block', marginBottom: 6 }}>📬</span>
                <p style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-primary)' }}>No pending invitations</p>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-tertiary)', marginTop: 2 }}>
                  When teams invite you based on complementary skills, they will appear here.
                </p>
              </Card>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {pendingInvites.map((invite) => (
                  <Card key={invite._id} className="invite-card animate-slide-up">
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 8 }}>
                      <div>
                        <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase' }}>
                          Invitation to Join
                        </span>
                        <h4 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                          {invite.team?.name || 'Hackathon Team'}
                        </h4>
                        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                          For: <strong>{invite.competition?.title}</strong>
                        </p>
                      </div>
                      <span className="chip chip-warning">Pending</span>
                    </div>

                    <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', background: 'var(--bg-surface-secondary)', padding: '8px 12px', borderRadius: 'var(--radius-sm)', marginBottom: 14 }}>
                      "{invite.message || 'We would love to have you on our team!'}"
                    </p>

                    <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={actionLoadingId === invite._id}
                        onClick={() => handleRejectInvite(invite._id)}
                      >
                        Decline
                      </Button>
                      <Button
                        variant="primary"
                        size="sm"
                        loading={actionLoadingId === invite._id}
                        onClick={() => handleAcceptInvite(invite._id)}
                      >
                        Accept & Join Team
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: My Teams & Upcoming Competitions */}
        <div className="dashboard-col-right">
          {/* My Teams Section */}
          <div style={{ marginBottom: 32 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <div>
                <h2 style={{ fontSize: '1.35rem', fontWeight: 800 }}>My Teams</h2>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)' }}>
                  Teams you lead or collaborate in.
                </p>
              </div>
              <Link to="/teams">
                <Button variant="ghost" size="sm">View All ({myTeams.length}) →</Button>
              </Link>
            </div>

            {loading ? (
              <SkeletonCard height={160} count={2} />
            ) : myTeams.length === 0 ? (
              <EmptyState
                icon="👥"
                title="You have not joined any teams yet"
                description="Explore competitions and create your team to run complementary skill-gap analysis!"
                actionLabel="Explore Competitions"
                onAction={() => navigate('/competitions')}
              />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {myTeams.map((team) => {
                  const isLeader = team.leader?._id === user?._id || team.leader === user?._id;
                  const memberCount = team.members?.length || 1;
                  const maxCap = team.competition?.teamSize?.max || 4;

                  return (
                    <Card key={team._id} className="team-dash-card">
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>{team.name}</h3>
                            {isLeader && <span className="chip chip-primary" style={{ padding: '2px 8px', fontSize: '0.72rem' }}>Leader</span>}
                            <span className="chip chip-neutral" style={{ padding: '2px 8px', fontSize: '0.72rem' }}>
                              {memberCount} / {maxCap} Members
                            </span>
                          </div>
                          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                            🏆 {team.competition?.title}
                          </p>
                        </div>

                        <Link to={`/skill-gap?teamId=${team._id}`}>
                          <Button variant="primary" size="sm" icon="⚡">
                            Skill-Gap
                          </Button>
                        </Link>
                      </div>

                      {/* Team Member Avatars & Skills */}
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--border-subtle)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ fontSize: '0.78rem', color: 'var(--text-tertiary)', fontWeight: 600 }}>Roster:</span>
                          <div style={{ display: 'flex', marginLeft: 4 }}>
                            {team.members?.map((m, i) => (
                              <img
                                key={i}
                                src={m.user?.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(m.user?.name || 'User')}`}
                                alt={m.user?.name}
                                title={`${m.user?.name} (${m.role})`}
                                style={{
                                  width: 28,
                                  height: 28,
                                  borderRadius: '50%',
                                  border: '2px solid var(--bg-surface)',
                                  marginLeft: i > 0 ? -8 : 0,
                                }}
                              />
                            ))}
                          </div>
                        </div>

                        <div style={{ display: 'flex', gap: 8 }}>
                          <Link to={`/teams/${team._id}`}>
                            <Button variant="secondary" size="sm">Manage Team</Button>
                          </Link>
                          <Link to={`/recommendations?teamId=${team._id}`}>
                            <Button variant="outline" size="sm">Find Teammates 🎯</Button>
                          </Link>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>

          {/* Upcoming Competitions Preview */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <div>
                <h2 style={{ fontSize: '1.35rem', fontWeight: 800 }}>Featured Hackathons</h2>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)' }}>
                  Upcoming hackathons with active matchmaking.
                </p>
              </div>
              <Link to="/competitions">
                <Button variant="ghost" size="sm">Browse All →</Button>
              </Link>
            </div>

            <div className="grid-2">
              {competitions.map((comp) => (
                <Card key={comp._id} className="comp-mini-card">
                  <span className="chip chip-neutral" style={{ marginBottom: 8, fontSize: '0.72rem' }}>
                    {comp.domain || 'Tech'}
                  </span>
                  <h4 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: 4 }}>{comp.title}</h4>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 12 }}>
                    Prize: <strong style={{ color: 'var(--color-primary)' }}>{comp.prizePool}</strong> • Max Team: {comp.teamSize?.max}
                  </p>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 14 }}>
                    {(comp.requiredSkills || []).slice(0, 3).map((s, i) => (
                      <span key={i} className="chip chip-neutral" style={{ fontSize: '0.72rem', padding: '2px 8px' }}>
                        {s}
                      </span>
                    ))}
                    {(comp.requiredSkills || []).length > 3 && (
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)', alignSelf: 'center' }}>
                        +{comp.requiredSkills.length - 3} more
                      </span>
                    )}
                  </div>

                  <Link to={`/competitions/${comp._id}`} style={{ width: '100%' }}>
                    <Button variant="secondary" size="sm" style={{ width: '100%' }}>
                      View Details & Form Team
                    </Button>
                  </Link>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .dashboard-page {
          padding-bottom: 40px;
        }
        .dashboard-metrics-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
          margin-bottom: 32px;
        }
        @media (max-width: 991px) {
          .dashboard-metrics-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
        @media (max-width: 480px) {
          .dashboard-metrics-grid {
            grid-template-columns: 1fr;
          }
        }
        .metric-card {
          background: var(--bg-surface);
          border-radius: var(--radius-lg);
          padding: 18px 20px;
          border: 1px solid var(--border-subtle);
          display: flex;
          align-items: center;
          gap: 16px;
          box-shadow: var(--shadow-sm);
        }
        .metric-icon {
          width: 48px;
          height: 48px;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.4rem;
          background: var(--bg-surface-secondary);
        }
        .metric-val {
          font-size: 1.6rem;
          font-weight: 800;
          letter-spacing: -0.02em;
          line-height: 1.1;
        }
        .metric-title {
          font-size: 0.82rem;
          color: var(--text-tertiary);
          font-weight: 600;
          margin-top: 2px;
        }
        .dashboard-layout {
          display: grid;
          grid-template-columns: 360px 1fr;
          gap: 28px;
        }
        @media (max-width: 1080px) {
          .dashboard-layout {
            grid-template-columns: 1fr;
          }
        }
        .profile-avatar-lg {
          width: 68px;
          height: 68px;
          border-radius: 50%;
          background: var(--bg-surface-secondary);
          border: 2px solid var(--border-medium);
        }
        .invite-card {
          border-left: 4px solid var(--color-primary);
        }
        .comp-mini-card {
          padding: 18px;
        }
      `}</style>
    </div>
  );
};

export default DashboardPage;
