import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { teamService } from '../services/api';
import Card from '../components/Card';
import Button from '../components/Button';
import ProgressRing from '../components/ProgressRing';
import ComparisonChart from '../components/ComparisonChart';
import EmptyState from '../components/EmptyState';
import SkeletonCard from '../components/SkeletonLoader';

const SkillGapPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const teamIdParam = searchParams.get('teamId');
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [teams, setTeams] = useState([]);
  const [selectedTeamId, setSelectedTeamId] = useState(teamIdParam || '');
  const [analysisData, setAnalysisData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load user's teams
  useEffect(() => {
    const loadTeams = async () => {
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
        showToast('Failed to load teams', 'error');
        setLoading(false);
      }
    };

    loadTeams();
  }, []);

  // Run skill gap analysis whenever selected team changes
  useEffect(() => {
    if (!selectedTeamId) return;

    const fetchGapAnalysis = async () => {
      try {
        setLoading(true);
        const res = await teamService.getSkillGap(selectedTeamId);
        setAnalysisData(res.data);
      } catch (err) {
        showToast(err.response?.data?.message || 'Error running skill gap analysis', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchGapAnalysis();
  }, [selectedTeamId]);

  const handleTeamChange = (newId) => {
    setSelectedTeamId(newId);
    setSearchParams({ teamId: newId });
  };

  const selectedTeamObj = teams.find(t => t._id === selectedTeamId);
  const gap = analysisData?.analysis;

  return (
    <div className="skill-gap-page animate-fade-in">
      {/* Header */}
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <span className="chip chip-primary" style={{ padding: '3px 10px' }}>AI Engine</span>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-tertiary)', fontWeight: 600 }}>Algorithm v2.4</span>
          </div>
          <h1 className="page-title">Skill-Gap Analysis</h1>
          <p className="page-subtitle">Evaluate team coverage against hackathon requirements and identify missing talent.</p>
        </div>

        {/* Team Selector Dropdown */}
        {teams.length > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Select Team:</span>
            <select
              className="input-field"
              style={{ width: 'auto', padding: '10px 18px', fontWeight: 700 }}
              value={selectedTeamId}
              onChange={(e) => handleTeamChange(e.target.value)}
            >
              {teams.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.name} ({t.competition?.title?.substring(0, 24)}...)
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {loading ? (
        <SkeletonCard height={320} count={2} />
      ) : teams.length === 0 ? (
        <EmptyState
          icon="⚡"
          title="No Teams to Analyze"
          description="You need to be part of a team registered for a competition to perform a skill-gap analysis."
          actionLabel="Browse Competitions"
          onAction={() => navigate('/competitions')}
        />
      ) : !gap ? (
        <EmptyState
          icon="⚠️"
          title="Analysis Unavailable"
          description="Could not compute skill gap for this team. Ensure the competition has required skills."
        />
      ) : (
        <div>
          {/* Main Hero Metric Banner */}
          <Card className="gap-hero-card">
            <div className="gap-hero-layout">
              {/* Animated Progress Ring */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '10px 20px' }}>
                <ProgressRing
                  percentage={gap.coveragePercentage}
                  size={140}
                  strokeWidth={12}
                  sublabel="Covered"
                  animate={true}
                  colorScheme={gap.coveragePercentage >= 80 ? 'matched' : gap.coveragePercentage >= 50 ? 'auto' : 'missing'}
                />
              </div>

              {/* Status and Action */}
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                  <h2 style={{ fontSize: '1.6rem', fontWeight: 800 }}>
                    {selectedTeamObj?.name || 'Team Squad'}
                  </h2>
                  <span className="chip chip-neutral">
                    {gap.coveredCount} of {gap.totalRequired} Skills Covered
                  </span>
                </div>

                <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', marginBottom: 16 }}>
                  Competition: <strong>{analysisData?.team?.competition?.title}</strong>
                </p>

                {gap.missingCount > 0 ? (
                  <div style={{ padding: '12px 18px', background: 'var(--color-missing-bg)', border: '1px solid var(--color-missing-border)', borderRadius: 'var(--radius-md)', marginBottom: 20 }}>
                    <div style={{ color: 'var(--color-missing-text)', fontWeight: 700, fontSize: '0.92rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span>⚠️</span> Missing {gap.missingCount} Essential Skills: {gap.missingSkills.join(', ')}
                    </div>
                    <p style={{ fontSize: '0.82rem', color: 'var(--color-missing-text)', marginTop: 4, opacity: 0.9 }}>
                      Recruiting a teammate proficient in these missing areas will elevate your score to 100%!
                    </p>
                  </div>
                ) : (
                  <div style={{ padding: '12px 18px', background: 'var(--color-matched-bg)', border: '1px solid var(--color-matched-border)', borderRadius: 'var(--radius-md)', marginBottom: 20 }}>
                    <div style={{ color: 'var(--color-matched-text)', fontWeight: 700, fontSize: '0.92rem' }}>
                      🎉 Complete 100% Skill Coverage Achieved!
                    </div>
                    <p style={{ fontSize: '0.82rem', color: 'var(--color-matched-text)', marginTop: 4 }}>
                      Your team covers every single required technology for this hackathon.
                    </p>
                  </div>
                )}

                {/* Direct Action Button */}
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  <Link to={`/recommendations?teamId=${selectedTeamId}`}>
                    <Button variant="primary" size="lg" icon="🎯">
                      Find Teammates with Missing Skills →
                    </Button>
                  </Link>

                  <Link to={`/teams/${selectedTeamId}`}>
                    <Button variant="secondary" size="lg">
                      Manage Roster
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </Card>

          {/* Deep-Dive Grid: Covered vs Missing, and Visual Comparison Chart */}
          <div className="gap-details-grid" style={{ marginTop: 28 }}>
            {/* Column 1: Detailed Breakdown Lists */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {/* Missing Skills Box */}
              <Card
                title={`Missing Skills (${gap.missingCount})`}
                subtitle="Skills required by competition that no current member possesses"
              >
                {gap.missingCount === 0 ? (
                  <p style={{ fontSize: '0.88rem', color: 'var(--color-matched-text)', fontWeight: 600 }}>
                    ✓ No missing skills! All required competencies covered.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 10 }}>
                    {gap.missingSkills.map((skill, i) => (
                      <div
                        key={i}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '12px 16px',
                          background: 'var(--color-missing-bg)',
                          borderRadius: 'var(--radius-md)',
                          border: '1px solid var(--color-missing-border)',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <span style={{ color: 'var(--color-missing-text)', fontWeight: 900 }}>!</span>
                          <span style={{ fontWeight: 700, color: 'var(--color-missing-text)' }}>{skill}</span>
                        </div>
                        <Link to={`/recommendations?teamId=${selectedTeamId}&skill=${encodeURIComponent(skill)}`}>
                          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--color-primary)', textDecoration: 'underline' }}>
                            Find Candidate →
                          </span>
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              {/* Covered Skills Box */}
              <Card
                title={`Covered Skills (${gap.coveredCount})`}
                subtitle="Required competencies already fulfilled by your members"
              >
                {gap.coveredCount === 0 ? (
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-tertiary)', fontStyle: 'italic' }}>
                    No required skills covered yet.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 10 }}>
                    {gap.coveredSkills.map((item, i) => (
                      <div
                        key={i}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '12px 16px',
                          background: 'var(--color-matched-bg)',
                          borderRadius: 'var(--radius-md)',
                          border: '1px solid var(--color-matched-border)',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <span style={{ color: 'var(--color-matched-text)', fontWeight: 900 }}>✓</span>
                          <span style={{ fontWeight: 700, color: 'var(--color-matched-text)' }}>{item.name}</span>
                        </div>
                        <span style={{ fontSize: '0.78rem', color: 'var(--color-matched-text)', fontWeight: 600 }}>
                          Brought by: {item.contributors?.join(', ') || 'Team'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>

            {/* Column 2: Visual Comparison Chart & Logic Summary */}
            <div>
              <Card
                title="Visual Requirement vs Team Coverage"
                subtitle="Side-by-side competency mapping"
              >
                <div style={{ marginTop: 12 }}>
                  <ComparisonChart
                    requiredSkills={analysisData?.team?.competition?.requiredSkills || []}
                    coveredSkills={gap.coveredSkills}
                    missingSkills={gap.missingSkills}
                  />
                </div>

                <div style={{ marginTop: 24, padding: '16px', background: 'var(--bg-surface-secondary)', borderRadius: 'var(--radius-md)' }}>
                  <h4 style={{ fontSize: '0.88rem', fontWeight: 700, marginBottom: 4 }}>
                    How HackMate Resolves this Gap:
                  </h4>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    When you click "Find Teammates", our algorithm scores all eligible students across the campus directory using:
                    <br />
                    • <strong>50%</strong> weight on candidate having your missing skills ({gap.missingSkills.join(', ') || 'None'})
                    <br />
                    • <strong>25%</strong> weight on overall hackathon relevance
                    <br />
                    • <strong>15%</strong> domain interest overlap & <strong>10%</strong> schedule availability.
                  </p>
                </div>
              </Card>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .gap-hero-card {
          padding: 32px;
          border: 1.5px solid var(--border-medium);
        }
        .gap-hero-layout {
          display: flex;
          align-items: center;
          gap: 36px;
        }
        @media (max-width: 860px) {
          .gap-hero-layout {
            flex-direction: column;
            text-align: center;
          }
        }
        .gap-details-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
        }
        @media (max-width: 900px) {
          .gap-details-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default SkillGapPage;
