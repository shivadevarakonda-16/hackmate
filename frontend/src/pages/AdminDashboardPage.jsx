import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { adminService, competitionService, userService, teamService } from '../services/api';
import Card from '../components/Card';
import Button from '../components/Button';
import Chip from '../components/Chip';
import Modal from '../components/Modal';
import ProgressRing from '../components/ProgressRing';
import EmptyState from '../components/EmptyState';
import SkeletonCard from '../components/SkeletonLoader';

const AdminDashboardPage = () => {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'competitions' | 'students' | 'teams' | 'invitations'
  const [statsData, setStatsData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Competitions CRUD state
  const [competitions, setCompetitions] = useState([]);
  const [showCompModal, setShowCompModal] = useState(false);
  const [editingComp, setEditingComp] = useState(null);
  const [compForm, setCompForm] = useState({
    title: '',
    description: '',
    domain: 'Artificial Intelligence',
    requiredSkills: '',
    deadline: '',
    prizePool: '₹1,00,000',
    maxTeamSize: 4,
  });

  // Students CRUD state
  const [students, setStudents] = useState([]);
  const [studentSearch, setStudentSearch] = useState('');

  // Teams CRUD state
  const [teams, setTeams] = useState([]);

  // Invitations state
  const [allInvitations, setAllInvitations] = useState([]);

  // Fetch admin platform statistics
  const fetchAdminStats = async () => {
    try {
      setLoading(true);
      const [statsRes, compsRes, usersRes, invsRes] = await Promise.all([
        adminService.getStats(),
        competitionService.getCompetitions(),
        userService.getUsers({ limit: 100 }),
        adminService.getAllInvitations(),
      ]);

      setStatsData(statsRes.data);
      setCompetitions(compsRes.data.competitions || []);
      setStudents(usersRes.data.users || []);
      setAllInvitations(invsRes.data.invitations || []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to fetch admin metrics', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAdmin) {
      showToast('Access Denied: Admin privileges required', 'error');
      navigate('/dashboard');
      return;
    }
    fetchAdminStats();
  }, [isAdmin]);

  // Competition handlers
  const handleOpenCompModal = (comp = null) => {
    if (comp) {
      setEditingComp(comp);
      setCompForm({
        title: comp.title,
        description: comp.description,
        domain: comp.domain || 'Artificial Intelligence',
        requiredSkills: (comp.requiredSkills || []).join(', '),
        deadline: comp.deadline ? new Date(comp.deadline).toISOString().split('T')[0] : '',
        prizePool: comp.prizePool || '₹1,00,000',
        maxTeamSize: comp.teamSize?.max || 4,
      });
    } else {
      setEditingComp(null);
      setCompForm({
        title: '',
        description: '',
        domain: 'Artificial Intelligence',
        requiredSkills: 'React, Node.js, Python, Machine Learning',
        deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        prizePool: '₹1,50,000',
        maxTeamSize: 4,
      });
    }
    setShowCompModal(true);
  };

  const handleSaveComp = async (e) => {
    e.preventDefault();
    try {
      const skillsArray = compForm.requiredSkills
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);

      const payload = {
        title: compForm.title,
        description: compForm.description,
        domain: compForm.domain,
        requiredSkills: skillsArray,
        deadline: new Date(compForm.deadline),
        prizePool: compForm.prizePool,
        teamSize: { min: 2, max: Number(compForm.maxTeamSize) },
      };

      if (editingComp) {
        await competitionService.updateCompetition(editingComp._id, payload);
        showToast('Competition updated!', 'success');
      } else {
        await competitionService.createCompetition(payload);
        showToast('Competition created!', 'success');
      }

      setShowCompModal(false);
      fetchAdminStats();
    } catch (err) {
      showToast(err.response?.data?.message || 'Error saving competition', 'error');
    }
  };

  const handleDeleteComp = async (compId, compTitle) => {
    if (!window.confirm(`Delete competition "${compTitle}" and all its teams?`)) return;
    try {
      await competitionService.deleteCompetition(compId);
      showToast('Competition deleted', 'info');
      fetchAdminStats();
    } catch (err) {
      showToast(err.response?.data?.message || 'Error deleting competition', 'error');
    }
  };

  // Student Delete Handler
  const handleDeleteStudent = async (studentId, studentName) => {
    if (!window.confirm(`Are you sure you want to remove student "${studentName}"?`)) return;
    try {
      await userService.adminDeleteUser(studentId);
      showToast('Student removed from platform', 'info');
      fetchAdminStats();
    } catch (err) {
      showToast('Failed to delete student', 'error');
    }
  };

  const filteredStudents = students.filter(s =>
    (s.name || '').toLowerCase().includes(studentSearch.toLowerCase()) ||
    (s.email || '').toLowerCase().includes(studentSearch.toLowerCase()) ||
    (s.college || '').toLowerCase().includes(studentSearch.toLowerCase())
  );

  const stats = statsData?.stats || {};

  return (
    <div className="admin-page animate-fade-in">
      {/* Page Header */}
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <span className="chip chip-primary" style={{ padding: '3px 10px' }}>Admin Console</span>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-tertiary)', fontWeight: 600 }}>Platform Governance</span>
          </div>
          <h1 className="page-title">HackMate Administration</h1>
          <p className="page-subtitle">Real-time platform metrics, competition management, and directory administration.</p>
        </div>

        <Button variant="primary" size="md" onClick={() => handleOpenCompModal()}>
          + Create New Hackathon
        </Button>
      </div>

      {/* Tabs Navigation */}
      <div className="admin-tabs-bar">
        <button
          type="button"
          className={`admin-tab ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          📊 Analytics Overview
        </button>
        <button
          type="button"
          className={`admin-tab ${activeTab === 'competitions' ? 'active' : ''}`}
          onClick={() => setActiveTab('competitions')}
        >
          🏆 Hackathons ({competitions.length})
        </button>
        <button
          type="button"
          className={`admin-tab ${activeTab === 'students' ? 'active' : ''}`}
          onClick={() => setActiveTab('students')}
        >
          🎓 Students ({students.length})
        </button>
        <button
          type="button"
          className={`admin-tab ${activeTab === 'invitations' ? 'active' : ''}`}
          onClick={() => setActiveTab('invitations')}
        >
          ✉️ Invitations ({allInvitations.length})
        </button>
      </div>

      {loading ? (
        <SkeletonCard height={240} count={2} />
      ) : (
        <>
          {/* TAB 1: ANALYTICS OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="animate-slide-up">
              {/* Metric Cards Row */}
              <div className="admin-metrics-grid">
                <div className="admin-stat-card">
                  <div className="stat-num">{stats.totalStudents || 0}</div>
                  <div className="stat-lbl">Registered Students</div>
                </div>
                <div className="admin-stat-card">
                  <div className="stat-num">{stats.totalCompetitions || 0}</div>
                  <div className="stat-lbl">Active Hackathons</div>
                </div>
                <div className="admin-stat-card">
                  <div className="stat-num">{stats.totalTeams || 0}</div>
                  <div className="stat-lbl">Formed Teams</div>
                </div>
                <div className="admin-stat-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 24px' }}>
                  <div>
                    <div className="stat-num" style={{ color: 'var(--color-matched-text)' }}>
                      {stats.acceptanceRate || 0}%
                    </div>
                    <div className="stat-lbl">Invite Acceptance</div>
                  </div>
                  <ProgressRing percentage={stats.acceptanceRate || 0} size={54} strokeWidth={6} />
                </div>
              </div>

              {/* Charts & Distributions */}
              <div className="grid-2" style={{ marginTop: 28 }}>
                {/* Top Required Skills Bar Chart */}
                <Card title="Top Required Skills" subtitle="Most sought-after tech competencies across active hackathons">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
                    {(statsData?.topSkills || []).map((skillItem, idx) => (
                      <div key={idx}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', fontWeight: 700, marginBottom: 4 }}>
                          <span>{skillItem.name}</span>
                          <span style={{ color: 'var(--color-primary)' }}>{skillItem.count} Competitions</span>
                        </div>
                        <div style={{ width: '100%', height: 7, background: 'var(--bg-surface-secondary)', borderRadius: 'var(--radius-pill)', overflow: 'hidden' }}>
                          <div
                            style={{
                              width: `${(skillItem.count / (stats.totalCompetitions || 1)) * 100}%`,
                              height: '100%',
                              background: 'var(--color-primary)',
                              borderRadius: 'var(--radius-pill)',
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>

                {/* Domain Breakdown */}
                <Card title="Domain Distribution" subtitle="Hackathon domains on HackMate">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
                    {(statsData?.domainDistribution || []).map((item, idx) => (
                      <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: 'var(--bg-surface-secondary)', borderRadius: 'var(--radius-md)' }}>
                        <span style={{ fontWeight: 600, fontSize: '0.88rem' }}>{item.domain}</span>
                        <span className="chip chip-primary" style={{ padding: '2px 8px', fontSize: '0.74rem' }}>
                          {item.count} events
                        </span>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            </div>
          )}

          {/* TAB 2: COMPETITIONS CRUD */}
          {activeTab === 'competitions' && (
            <div className="animate-slide-up">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Manage Hackathons</h3>
                <Button variant="primary" size="sm" onClick={() => handleOpenCompModal()}>
                  + Add New Hackathon
                </Button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {competitions.map((comp) => (
                  <Card key={comp._id} className="admin-entry-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <h4 style={{ fontSize: '1.2rem', fontWeight: 800 }}>{comp.title}</h4>
                          <span className="chip chip-primary" style={{ fontSize: '0.72rem' }}>{comp.domain}</span>
                        </div>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                          Prize: <strong>{comp.prizePool}</strong> • Team Size: {comp.teamSize?.min}-{comp.teamSize?.max} • Registered Teams: <strong>{comp.teamCount || 0}</strong>
                        </p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                          {(comp.requiredSkills || []).map((s, i) => (
                            <span key={i} className="chip chip-neutral" style={{ fontSize: '0.72rem', padding: '2px 8px' }}>
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: 8 }}>
                        <Button variant="secondary" size="sm" onClick={() => handleOpenCompModal(comp)}>
                          Edit ✎
                        </Button>
                        <Button variant="danger" size="sm" onClick={() => handleDeleteComp(comp._id, comp.title)}>
                          Delete ✕
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: STUDENTS DIRECTORY */}
          {activeTab === 'students' && (
            <div className="animate-slide-up">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Student Directory ({filteredStudents.length})</h3>
                <input
                  type="text"
                  placeholder="Search student by name, college, email..."
                  className="input-field"
                  style={{ width: 280, padding: '8px 14px' }}
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                />
              </div>

              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>College & Branch</th>
                      <th>Skills</th>
                      <th>Availability</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.map((s) => (
                      <tr key={s._id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <img
                              src={s.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(s.name)}`}
                              alt={s.name}
                              style={{ width: 34, height: 34, borderRadius: '50%' }}
                            />
                            <div>
                              <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{s.name}</div>
                              <div style={{ fontSize: '0.76rem', color: 'var(--text-tertiary)' }}>{s.email}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{s.college}</div>
                          <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>{s.year} • {s.branch}</div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, maxWidth: 260 }}>
                            {(s.skills || []).slice(0, 3).map((sk, i) => (
                              <span key={i} className="chip chip-neutral" style={{ fontSize: '0.68rem', padding: '1px 6px' }}>
                                {typeof sk === 'string' ? sk : sk.name}
                              </span>
                            ))}
                            {(s.skills || []).length > 3 && (
                              <span style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)', alignSelf: 'center' }}>
                                +{s.skills.length - 3}
                              </span>
                            )}
                          </div>
                        </td>
                        <td>
                          <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                            {s.availability?.type || 'Flexible'}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn-pill btn-danger"
                            style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                            onClick={() => handleDeleteStudent(s._id, s.name)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: INVITATIONS OVERSIGHT */}
          {activeTab === 'invitations' && (
            <div className="animate-slide-up">
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: 16 }}>Platform Invitations Oversight</h3>

              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Inviting Team</th>
                      <th>Candidate Invitee</th>
                      <th>Competition</th>
                      <th>Status</th>
                      <th>Sent At</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allInvitations.map((inv) => (
                      <tr key={inv._id}>
                        <td>
                          <div style={{ fontWeight: 700 }}>{inv.team?.name || 'Team'}</div>
                          <div style={{ fontSize: '0.76rem', color: 'var(--text-tertiary)' }}>By {inv.inviter?.name}</div>
                        </td>
                        <td>
                          <div style={{ fontWeight: 700 }}>{inv.invitee?.name || 'Student'}</div>
                          <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>{inv.invitee?.college}</div>
                        </td>
                        <td>{inv.competition?.title}</td>
                        <td>
                          <span className={`chip ${inv.status === 'accepted' ? 'chip-matched' : inv.status === 'rejected' ? 'chip-missing' : 'chip-primary'}`}>
                            {inv.status}
                          </span>
                        </td>
                        <td style={{ fontSize: '0.82rem', color: 'var(--text-tertiary)' }}>
                          {new Date(inv.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* Competition Edit / Create Modal */}
      <Modal
        isOpen={showCompModal}
        onClose={() => setShowCompModal(false)}
        title={editingComp ? 'Edit Hackathon' : 'Create New Hackathon'}
        subtitle="Specify required skills and deadlines for matching."
      >
        <form onSubmit={handleSaveComp}>
          <div className="form-group">
            <label className="form-label">Competition Title *</label>
            <input
              type="text"
              required
              className="input-field"
              value={compForm.title}
              onChange={(e) => setCompForm({ ...compForm, title: e.target.value })}
            />
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Domain *</label>
              <select
                className="input-field"
                value={compForm.domain}
                onChange={(e) => setCompForm({ ...compForm, domain: e.target.value })}
              >
                <option value="Artificial Intelligence">Artificial Intelligence</option>
                <option value="FinTech">FinTech</option>
                <option value="Healthcare">Healthcare</option>
                <option value="Web3 & Cryptography">Web3 & Cryptography</option>
                <option value="Sustainability">Sustainability</option>
                <option value="EdTech">EdTech</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Prize Pool</label>
              <input
                type="text"
                className="input-field"
                value={compForm.prizePool}
                onChange={(e) => setCompForm({ ...compForm, prizePool: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Required Skills (Comma separated) *</label>
            <input
              type="text"
              required
              placeholder="e.g. React, Node.js, Python, Machine Learning, MongoDB"
              className="input-field"
              value={compForm.requiredSkills}
              onChange={(e) => setCompForm({ ...compForm, requiredSkills: e.target.value })}
            />
            <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
              These skills form the baseline for team Skill-Gap Analysis and matching engine.
            </span>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Deadline Date *</label>
              <input
                type="date"
                required
                className="input-field"
                value={compForm.deadline}
                onChange={(e) => setCompForm({ ...compForm, deadline: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Maximum Team Size</label>
              <input
                type="number"
                min="2"
                max="8"
                className="input-field"
                value={compForm.maxTeamSize}
                onChange={(e) => setCompForm({ ...compForm, maxTeamSize: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Description *</label>
            <textarea
              rows="3"
              required
              className="input-field"
              value={compForm.description}
              onChange={(e) => setCompForm({ ...compForm, description: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
            <Button type="button" variant="secondary" onClick={() => setShowCompModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {editingComp ? 'Update Hackathon' : 'Create Hackathon'}
            </Button>
          </div>
        </form>
      </Modal>

      <style>{`
        .admin-page {
          padding-bottom: 40px;
        }
        .admin-tabs-bar {
          display: flex;
          gap: 8px;
          border-bottom: 1px solid var(--border-subtle);
          margin-bottom: 24px;
          overflow-x: auto;
          padding-bottom: 8px;
        }
        .admin-tab {
          padding: 10px 18px;
          border-radius: var(--radius-pill);
          font-weight: 700;
          font-size: 0.88rem;
          color: var(--text-secondary);
          transition: all var(--transition-fast);
          white-space: nowrap;
        }
        .admin-tab:hover {
          background: var(--bg-surface-secondary);
          color: var(--text-primary);
        }
        .admin-tab.active {
          background: var(--color-primary-tint);
          color: var(--color-primary);
        }
        .admin-metrics-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
        }
        @media (max-width: 991px) {
          .admin-metrics-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
        @media (max-width: 480px) {
          .admin-metrics-grid {
            grid-template-columns: 1fr;
          }
        }
        .admin-stat-card {
          background: var(--bg-surface);
          border-radius: var(--radius-lg);
          padding: 20px 24px;
          border: 1px solid var(--border-subtle);
        }
        .stat-num {
          font-size: 2.2rem;
          font-weight: 900;
          letter-spacing: -0.03em;
          color: var(--text-primary);
          line-height: 1.1;
        }
        .stat-lbl {
          font-size: 0.82rem;
          font-weight: 600;
          color: var(--text-tertiary);
          margin-top: 4px;
        }
        .admin-entry-card {
          padding: 20px 24px;
        }
        .admin-table-wrapper {
          overflow-x: auto;
          background: var(--bg-surface);
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-subtle);
        }
        .admin-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }
        .admin-table th {
          padding: 14px 18px;
          font-size: 0.78rem;
          font-weight: 800;
          color: var(--text-tertiary);
          text-transform: uppercase;
          border-bottom: 1px solid var(--border-subtle);
          background: var(--bg-surface-secondary);
        }
        .admin-table td {
          padding: 14px 18px;
          border-bottom: 1px solid var(--border-subtle);
          font-size: 0.88rem;
          vertical-align: middle;
        }
        .admin-table tr:hover td {
          background: var(--bg-surface-secondary);
        }
      `}</style>
    </div>
  );
};

export default AdminDashboardPage;
