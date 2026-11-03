import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { teamService, userService, invitationService } from '../services/api';
import Card from '../components/Card';
import Button from '../components/Button';
import Chip from '../components/Chip';
import Modal from '../components/Modal';
import SkillBadge from '../components/SkillBadge';
import EmptyState from '../components/EmptyState';
import SkeletonCard from '../components/SkeletonLoader';

const TeamManagementPage = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const teamId = id || searchParams.get('teamId');
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [myTeams, setMyTeams] = useState([]);
  const [currentTeam, setCurrentTeam] = useState(null);
  const [loading, setLoading] = useState(true);

  // Add Member Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [studentSearch, setStudentSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchingStudents, setSearchingStudents] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  // Invite Modal State
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteeStudent, setInviteeStudent] = useState(null);
  const [inviteMessage, setInviteMessage] = useState('');

  // Fetch all my teams
  const fetchTeams = async () => {
    try {
      setLoading(true);
      const res = await teamService.getMyTeams();
      const teams = res.data.teams || [];
      setMyTeams(teams);

      if (teamId) {
        const found = teams.find(t => t._id === teamId);
        if (found) {
          setCurrentTeam(found);
        } else {
          // Fetch directly by id
          const singleRes = await teamService.getTeamById(teamId);
          setCurrentTeam(singleRes.data.team);
        }
      } else if (teams.length > 0) {
        setCurrentTeam(teams[0]);
      }
    } catch {
      showToast('Error loading teams', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeams();
  }, [teamId]);

  // Search students for direct adding
  const handleSearchStudents = async (query) => {
    setStudentSearch(query);
    if (!query.trim() || query.length < 2) {
      setSearchResults([]);
      return;
    }

    try {
      setSearchingStudents(true);
      const res = await userService.getUsers({ search: query, limit: 10 });
      // Exclude students who are already members
      const existingIds = new Set(
        (currentTeam?.members || []).map(m => m.user?._id || m.user)
      );
      const filtered = (res.data.users || []).filter(u => !existingIds.has(u._id));
      setSearchResults(filtered);
    } catch {
      // ignore
    } finally {
      setSearchingStudents(false);
    }
  };

  // Add member directly
  const handleAddMember = async (student) => {
    try {
      setActionLoading(true);
      const res = await teamService.addMember(currentTeam._id, {
        userId: student._id,
        role: 'Member',
      });
      showToast(res.data.message || `Added ${student.name} to team!`, 'success');
      setCurrentTeam(res.data.team);
      setShowAddModal(false);
      setStudentSearch('');
      setSearchResults([]);
      fetchTeams();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not add member', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Remove member
  const handleRemoveMember = async (memberUserId, memberName) => {
    const isSelf = memberUserId === user?._id;
    const confirmMsg = isSelf
      ? 'Are you sure you want to leave this team?'
      : `Remove ${memberName} from the team?`;

    if (!window.confirm(confirmMsg)) return;

    try {
      const res = await teamService.removeMember(currentTeam._id, memberUserId);
      showToast(res.data.message || 'Member removed', 'info');
      fetchTeams();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to remove member', 'error');
    }
  };

  // Send invitation from modal
  const handleSendInvite = async (e) => {
    e.preventDefault();
    if (!inviteeStudent) return;

    try {
      setActionLoading(true);
      const res = await invitationService.sendInvitation({
        teamId: currentTeam._id,
        inviteeId: inviteeStudent._id,
        message: inviteMessage || `Join our team ${currentTeam.name}!`,
      });
      showToast(res.data.message || 'Invitation sent successfully!', 'success');
      setShowInviteModal(false);
      setInviteeStudent(null);
      setInviteMessage('');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to send invitation', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const isLeader = currentTeam?.leader?._id === user?._id || currentTeam?.leader === user?._id;
  const maxCapacity = currentTeam?.competition?.teamSize?.max || 4;
  const isFull = (currentTeam?.members?.length || 0) >= maxCapacity;

  return (
    <div className="team-mgmt-page animate-fade-in">
      {/* Page Header */}
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 className="page-title">Team Management</h1>
          <p className="page-subtitle">Assemble your squad, inspect individual capabilities, and coordinate roster.</p>
        </div>
        <Link to="/competitions">
          <Button variant="secondary" size="md">+ Register for Another Hackathon</Button>
        </Link>
      </div>

      {loading ? (
        <SkeletonCard height={240} count={2} />
      ) : myTeams.length === 0 ? (
        <EmptyState
          icon="👥"
          title="No Teams Created"
          description="You are not part of any team yet. Join an existing team or create one for a hackathon."
          actionLabel="Browse Competitions"
          onAction={() => navigate('/competitions')}
        />
      ) : (
        <div className="team-mgmt-layout">
          {/* Teams Selector Sidebar / Pill row */}
          <div className="teams-selector-list">
            <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--text-tertiary)', textTransform: 'uppercase', marginBottom: 12 }}>
              Your Squads ({myTeams.length})
            </div>
            {myTeams.map((t) => {
              const selected = currentTeam?._id === t._id;
              return (
                <div
                  key={t._id}
                  className={`team-select-pill ${selected ? 'active' : ''}`}
                  onClick={() => setCurrentTeam(t)}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{t.name}</div>
                    <div style={{ fontSize: '0.78rem', color: selected ? 'var(--color-primary)' : 'var(--text-tertiary)', marginTop: 2 }}>
                      {t.competition?.title}
                    </div>
                  </div>
                  <span className="chip chip-neutral" style={{ fontSize: '0.72rem', padding: '2px 8px' }}>
                    {t.members?.length}/{t.competition?.teamSize?.max || 4}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Current Team Workspace */}
          {currentTeam && (
            <div className="team-workspace">
              {/* Team Banner Card */}
              <Card className="team-banner-card">
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <h2 style={{ fontSize: '1.65rem', fontWeight: 800 }}>{currentTeam.name}</h2>
                      <span className={`chip ${isFull ? 'chip-neutral' : 'chip-matched'}`}>
                        {isFull ? 'Full Squad' : 'Recruiting Teammates'}
                      </span>
                    </div>

                    <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', marginTop: 6 }}>
                      Registered for: <strong>{currentTeam.competition?.title}</strong>
                    </p>

                    {currentTeam.description && (
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)', marginTop: 6, fontStyle: 'italic' }}>
                        "{currentTeam.description}"
                      </p>
                    )}
                  </div>

                  {/* Actions Header */}
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <Link to={`/skill-gap?teamId=${currentTeam._id}`}>
                      <Button variant="primary" size="md" icon="⚡">
                        Run Skill-Gap Analysis
                      </Button>
                    </Link>
                    <Link to={`/recommendations?teamId=${currentTeam._id}`}>
                      <Button variant="outline" size="md" icon="🎯">
                        Find Candidates
                      </Button>
                    </Link>
                  </div>
                </div>

                {/* Team Capacity Progress Bar */}
                <div style={{ marginTop: 20 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>
                    <span>Roster Capacity</span>
                    <span>{currentTeam.members?.length} of {maxCapacity} slots filled</span>
                  </div>
                  <div style={{ width: '100%', height: 8, background: 'var(--bg-surface-secondary)', borderRadius: 'var(--radius-pill)', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${((currentTeam.members?.length || 1) / maxCapacity) * 100}%`,
                        height: '100%',
                        background: isFull ? '#10B981' : 'var(--color-primary)',
                        transition: 'width 0.4s ease',
                      }}
                    />
                  </div>
                </div>
              </Card>

              {/* Members Grid Header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '28px 0 16px 0', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Team Roster ({currentTeam.members?.length})</h3>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-tertiary)' }}>Inspect individual skills and roles.</p>
                </div>

                {!isFull && (
                  <div style={{ display: 'flex', gap: 10 }}>
                    <Button variant="secondary" size="sm" onClick={() => setShowAddModal(true)}>
                      + Add Student Directly
                    </Button>
                    <Link to={`/recommendations?teamId=${currentTeam._id}`}>
                      <Button variant="primary" size="sm">
                        + Search Recommendations
                      </Button>
                    </Link>
                  </div>
                )}
              </div>

              {/* Members Cards Grid */}
              <div className="grid-2">
                {currentTeam.members?.map((m) => {
                  const memberUser = m.user || {};
                  const isThisLeader = currentTeam.leader?._id === memberUser._id || currentTeam.leader === memberUser._id;
                  const isCurrentLoggedUser = memberUser._id === user?._id;

                  return (
                    <Card key={memberUser._id} className="member-card">
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 14 }}>
                        <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                          <img
                            src={memberUser.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(memberUser.name || 'Hacker')}`}
                            alt={memberUser.name}
                            className="member-avatar"
                          />
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <h4 style={{ fontSize: '1.1rem', fontWeight: 800 }}>{memberUser.name}</h4>
                              {isThisLeader && (
                                <span className="chip chip-primary" style={{ padding: '2px 8px', fontSize: '0.7rem' }}>
                                  Leader
                                </span>
                              )}
                            </div>
                            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                              {memberUser.college || 'Student'} • {memberUser.branch || 'Tech'}
                            </p>
                          </div>
                        </div>

                        {/* Leave / Remove Button */}
                        {(isLeader || isCurrentLoggedUser) && (
                          <button
                            type="button"
                            className="member-remove-btn"
                            title={isCurrentLoggedUser ? 'Leave Team' : 'Remove Member'}
                            onClick={() => handleRemoveMember(memberUser._id, memberUser.name)}
                          >
                            ✕
                          </button>
                        )}
                      </div>

                      {/* Member Skills */}
                      <div style={{ marginBottom: 12 }}>
                        <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', marginBottom: 6 }}>
                          Skills Contributed:
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                          {(memberUser.skills || []).map((s, idx) => (
                            <SkillBadge key={idx} skill={s} />
                          ))}
                          {(memberUser.skills || []).length === 0 && (
                            <span style={{ fontSize: '0.78rem', color: 'var(--text-tertiary)', fontStyle: 'italic' }}>
                              No skills listed
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Availability footnote */}
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', background: 'var(--bg-surface-secondary)', padding: '6px 10px', borderRadius: 'var(--radius-sm)' }}>
                        Available: <strong>{memberUser.availability?.type || 'Flexible'}</strong> ({memberUser.availability?.hoursPerWeek || 15} hrs/wk)
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Add Member Directly Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => { setShowAddModal(false); setSearchResults([]); setStudentSearch(''); }}
        title="Search & Add Student to Team"
        subtitle={`Adding to ${currentTeam?.name}. Max capacity is ${maxCapacity}.`}
      >
        <div>
          <div className="form-group">
            <label className="form-label">Search Student by Name or College</label>
            <input
              type="text"
              autoFocus
              placeholder="e.g. Rohan, Priya, Neha, IIT..."
              className="input-field"
              value={studentSearch}
              onChange={(e) => handleSearchStudents(e.target.value)}
            />
          </div>

          <div style={{ marginTop: 14 }}>
            {searchingStudents ? (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)' }}>Searching students...</p>
            ) : searchResults.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 300, overflowY: 'auto' }}>
                {searchResults.map((student) => (
                  <div key={student._id} className="student-search-row">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <img
                        src={student.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(student.name)}`}
                        alt={student.name}
                        style={{ width: 36, height: 36, borderRadius: '50%' }}
                      />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{student.name}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                          {student.college} • {student.branch}
                        </div>
                        <div style={{ display: 'flex', gap: 4, marginTop: 4, flexWrap: 'wrap' }}>
                          {(student.skills || []).slice(0, 3).map((s, idx) => (
                            <span key={idx} className="chip chip-neutral" style={{ fontSize: '0.68rem', padding: '1px 6px' }}>
                              {typeof s === 'string' ? s : s.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <Button
                      variant="primary"
                      size="sm"
                      loading={actionLoading}
                      onClick={() => handleAddMember(student)}
                    >
                      + Add
                    </Button>
                  </div>
                ))}
              </div>
            ) : studentSearch.length >= 2 ? (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)' }}>No students found matching "{studentSearch}".</p>
            ) : (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)' }}>Type at least 2 characters to search the student directory.</p>
            )}
          </div>
        </div>
      </Modal>

      <style>{`
        .team-mgmt-layout {
          display: grid;
          grid-template-columns: 280px 1fr;
          gap: 28px;
        }
        @media (max-width: 991px) {
          .team-mgmt-layout {
            grid-template-columns: 1fr;
          }
        }
        .teams-selector-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .team-select-pill {
          padding: 14px 18px;
          border-radius: var(--radius-lg);
          background: var(--bg-surface);
          border: 1.5px solid var(--border-subtle);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: space-between;
          transition: all var(--transition-fast);
        }
        .team-select-pill:hover {
          background: var(--bg-surface-secondary);
          border-color: var(--border-medium);
          transform: translateX(2px);
        }
        .team-select-pill.active {
          border-color: var(--color-primary);
          background: var(--color-primary-tint);
          box-shadow: var(--shadow-sm);
        }
        .team-banner-card {
          padding: 28px;
        }
        .member-card {
          padding: 20px;
        }
        .member-avatar {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          background: var(--bg-surface-secondary);
          border: 2px solid var(--border-subtle);
        }
        .member-remove-btn {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--bg-surface-secondary);
          color: var(--text-tertiary);
          font-size: 0.85rem;
          transition: all var(--transition-fast);
        }
        .member-remove-btn:hover {
          background: var(--color-missing-bg);
          color: var(--color-missing-text);
        }
        .student-search-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 10px 14px;
          background: var(--bg-surface-secondary);
          border-radius: var(--radius-md);
          gap: 12px;
        }
      `}</style>
    </div>
  );
};

export default TeamManagementPage;
