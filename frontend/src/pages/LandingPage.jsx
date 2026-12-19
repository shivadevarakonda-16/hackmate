import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Card from '../components/Card';
import Button from '../components/Button';
import ProgressRing from '../components/ProgressRing';

const LandingPage = () => {
  const { isAuthenticated, login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleQuickDemoLogin = async (email, password, roleLabel) => {
    try {
      await login(email, password);
      showToast(`Logged in as ${roleLabel}!`, 'success');
      navigate('/dashboard');
    } catch (err) {
      showToast(err.response?.data?.message || 'Quick login failed', 'error');
    }
  };

  return (
    <div className="landing-page animate-fade-in">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-badge animate-slide-up">
            <span className="hero-badge-dot" />
            <span>Next-Gen Hackathon Teammate Matching</span>
          </div>

          <h1 className="hero-title animate-slide-up" style={{ animationDelay: '0.1s' }}>
            Build winning teams with <span className="highlight-text">Skill-Gap Analysis</span>
          </h1>

          <p className="hero-description animate-slide-up" style={{ animationDelay: '0.18s' }}>
            HackMate eliminates the guesswork of hackathon team formation. Our complementary-skill engine automatically maps what your team lacks and discovers students who fill the exact gaps.
          </p>

          <div className="hero-actions animate-slide-up" style={{ animationDelay: '0.26s' }}>
            {isAuthenticated ? (
              <Link to="/dashboard">
                <Button size="lg" variant="primary">
                  Go to Dashboard →
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/auth?mode=register">
                  <Button size="lg" variant="primary">
                    Get Started Free
                  </Button>
                </Link>
                <Link to="/competitions">
                  <Button size="lg" variant="secondary">
                    Browse Competitions
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Quick Demo Login Pill Bar */}
          {!isAuthenticated && (
            <div className="quick-demo-card animate-slide-up" style={{ animationDelay: '0.34s' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Quick Demo Sign-In (One-Click)
              </div>
              <div className="quick-demo-buttons">
                <button
                  type="button"
                  className="demo-btn demo-leader"
                  onClick={() => handleQuickDemoLogin('aarav@hackmate.dev', 'Student@123', 'Demo Team Leader (Aarav)')}
                >
                  <span className="demo-avatar">👨‍💻</span>
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontWeight: 700 }}>Shiva (Leader)</div>
                    <div style={{ fontSize: '0.72rem', opacity: 0.8 }}>Missing Python & ML</div>
                  </div>
                </button>

                <button
                  type="button"
                  className="demo-btn demo-candidate"
                  onClick={() => handleQuickDemoLogin('rohan@hackmate.dev', 'Student@123', 'ML Candidate (Rohan)')}
                >
                  <span className="demo-avatar">🤖</span>
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontWeight: 700 }}>Chandu (Candidate)</div>
                    <div style={{ fontSize: '0.72rem', opacity: 0.8 }}>ML & Python Expert</div>
                  </div>
                </button>

                <button
                  type="button"
                  className="demo-btn demo-admin"
                  onClick={() => handleQuickDemoLogin('admin@hackmate.dev', 'Admin@123', 'Platform Admin')}
                >
                  <span className="demo-avatar">🛡️</span>
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontWeight: 700 }}>Platform Admin</div>
                    <div style={{ fontSize: '0.72rem', opacity: 0.8 }}>Admin Analytics & CRUD</div>
                  </div>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Hero Interactive Visualization Preview */}
        <div className="hero-visual animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <div className="preview-card">
            <div className="preview-card-header">
              <div>
                <span className="preview-badge">Demo Team Match</span>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginTop: 4 }}>NeuralCoders</h3>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-tertiary)' }}>Smart India AI Hackathon 2026</p>
              </div>
              <ProgressRing percentage={60} size={76} strokeWidth={7} sublabel="Covered" />
            </div>

            <div className="preview-skills">
              <div className="skill-item covered">
                <span>✓ React</span>
                <span className="contributor">Shiva</span>
              </div>
              <div className="skill-item covered">
                <span>✓ Node.js</span>
                <span className="contributor">Shiva</span>
              </div>
              <div className="skill-item covered">
                <span>✓ MongoDB</span>
                <span className="contributor">Shiva</span>
              </div>
              <div className="skill-item missing">
                <span>! Python</span>
                <span className="gap-tag">Missing Gap</span>
              </div>
              <div className="skill-item missing">
                <span>! Machine Learning</span>
                <span className="gap-tag">Missing Gap</span>
              </div>
            </div>

            <div className="preview-match-box">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: '1.5rem' }}>🎯</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Top Match: Rohan Mehta</div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--color-matched-text)', fontWeight: 600 }}>
                    94% Match — Fills Python & Machine Learning
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Animated Stats Bar */}
      <section className="stats-section">
        <div className="stat-box">
          <div className="stat-number">30+</div>
          <div className="stat-label">Verified Student Builders</div>
        </div>
        <div className="stat-box">
          <div className="stat-number">6</div>
          <div className="stat-label">Active Competitions</div>
        </div>
        <div className="stat-box">
          <div className="stat-number">8</div>
          <div className="stat-label">Formed Teams</div>
        </div>
        <div className="stat-box">
          <div className="stat-number">4-Factor</div>
          <div className="stat-label">Algorithmic Scoring</div>
        </div>
      </section>

      {/* How It Works Steps */}
      <section className="steps-section">
        <div className="section-header">
          <span className="section-tag">THE WORKFLOW</span>
          <h2 className="section-title">How HackMate Formulates Champions</h2>
          <p className="section-subtitle">A seamless four-step pipeline from hackathon registration to team submission.</p>
        </div>

        <div className="steps-grid">
          <Card className="step-card">
            <div className="step-num">01</div>
            <h3 className="step-title">Select Competition</h3>
            <p className="step-desc">
              Browse top hackathons with required tech stacks, team size caps, and countdown timers.
            </p>
          </Card>

          <Card className="step-card">
            <div className="step-num">02</div>
            <h3 className="step-title">Form Your Team</h3>
            <p className="step-desc">
              Create a team or join friends. Track member roles, skills, and current capacity in real-time.
            </p>
          </Card>

          <Card className="step-card">
            <div className="step-num">03</div>
            <h3 className="step-title">Run Skill-Gap Analysis</h3>
            <p className="step-desc">
              Instantly see covered skills vs missing skills with animated coverage rings and gap charts.
            </p>
          </Card>

          <Card className="step-card">
            <div className="step-num">04</div>
            <h3 className="step-title">Recruit Perfect Teammates</h3>
            <p className="step-desc">
              Match with candidates ranked by complementary missing skills, relevance, interests, and availability.
            </p>
          </Card>
        </div>
      </section>

      {/* Features Grid */}
      <section className="features-section">
        <div className="section-header">
          <span className="section-tag">ENGINE ARCHITECTURE</span>
          <h2 className="section-title">Designed for Competitive Hackers</h2>
        </div>

        <div className="grid-3">
          <Card title="Skill-Gap Engine" subtitle="Normalized Skill Intelligence">
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
              Intelligently maps alias technologies (e.g. ML = Machine Learning, Node = Node.js) and computes coverage percentages between competition requirements and team member skills.
            </p>
          </Card>

          <Card title="Multi-Factor Matching" subtitle="50-25-15-10 Formula">
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
              Weights missing skill coverage (50%), competition relevance (25%), interest compatibility (15%), and schedule availability (10%) to output intuitive 0-100% scores with human explanations.
            </p>
          </Card>

          <Card title="Seamless Invitations" subtitle="Capacity-Guarded Pipeline">
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
              Prevents duplicate requests and over-capacity teams. When an invited student accepts, they are automatically added to the team and missing skills update instantly.
            </p>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-container">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="brand-dot" />
            <span style={{ fontWeight: 800, fontSize: '1.2rem', color: 'var(--text-primary)' }}>HackMate</span>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)' }}>
            MERN Hackathon Teammate Matching Platform — OxygenOS Design Language
          </p>
        </div>
      </footer>

      <style>{`
        .landing-page {
          max-width: 1300px;
          margin: 0 auto;
          padding: 40px 24px 80px 24px;
        }
        .hero-section {
          display: grid;
          grid-template-columns: 1.2fr 0.8fr;
          gap: 48px;
          align-items: center;
          padding: 40px 0 60px 0;
        }
        @media (max-width: 991px) {
          .hero-section {
            grid-template-columns: 1fr;
            text-align: center;
          }
          .hero-actions {
            justify-content: center;
          }
        }
        .hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 16px;
          border-radius: var(--radius-pill);
          background-color: var(--color-primary-tint);
          color: var(--color-primary);
          font-size: 0.82rem;
          font-weight: 700;
          letter-spacing: -0.01em;
          margin-bottom: 20px;
        }
        .hero-badge-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background-color: var(--color-primary);
        }
        .hero-title {
          font-size: 3.2rem;
          font-weight: 800;
          letter-spacing: -0.04em;
          line-height: 1.15;
          color: var(--text-primary);
          margin-bottom: 20px;
        }
        @media (max-width: 640px) {
          .hero-title {
            font-size: 2.3rem;
          }
        }
        .highlight-text {
          color: var(--color-primary);
          background: linear-gradient(135deg, var(--color-primary) 0%, #FF5A5F 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .hero-description {
          font-size: 1.1rem;
          color: var(--text-secondary);
          line-height: 1.6;
          margin-bottom: 32px;
          max-width: 580px;
        }
        .hero-actions {
          display: flex;
          align-items: center;
          gap: 16px;
          flex-wrap: wrap;
        }
        .quick-demo-card {
          margin-top: 32px;
          padding: 16px 20px;
          background: var(--bg-surface);
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-medium);
          box-shadow: var(--shadow-sm);
        }
        .quick-demo-buttons {
          display: flex;
          gap: 12px;
          margin-top: 10px;
          flex-wrap: wrap;
        }
        .demo-btn {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px 16px;
          border-radius: var(--radius-pill);
          background: var(--bg-surface-secondary);
          color: var(--text-primary);
          font-size: 0.82rem;
          border: 1px solid var(--border-subtle);
          transition: all var(--transition-fast);
        }
        .demo-btn:hover {
          background: var(--border-medium);
          transform: translateY(-2px);
        }
        .demo-avatar {
          font-size: 1.3rem;
        }
        .preview-card {
          background: var(--bg-surface);
          border-radius: var(--radius-xl);
          padding: 28px;
          box-shadow: var(--shadow-float);
          border: 1px solid var(--border-subtle);
        }
        .preview-card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 20px;
        }
        .preview-badge {
          font-size: 0.72rem;
          font-weight: 700;
          padding: 4px 10px;
          border-radius: var(--radius-pill);
          background: var(--bg-surface-secondary);
          color: var(--text-secondary);
        }
        .preview-skills {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 20px;
        }
        .skill-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 10px 14px;
          border-radius: var(--radius-sm);
          font-size: 0.86rem;
          font-weight: 600;
        }
        .skill-item.covered {
          background-color: var(--color-matched-bg);
          color: var(--color-matched-text);
        }
        .skill-item.missing {
          background-color: var(--color-missing-bg);
          color: var(--color-missing-text);
        }
        .contributor {
          font-size: 0.75rem;
          opacity: 0.85;
        }
        .gap-tag {
          font-size: 0.72rem;
          padding: 2px 8px;
          border-radius: var(--radius-pill);
          background: var(--color-missing-text);
          color: #FFF;
        }
        .preview-match-box {
          padding: 14px 16px;
          background: var(--bg-surface-secondary);
          border-radius: var(--radius-md);
          border: 1px solid var(--border-subtle);
        }
        .stats-section {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 20px;
          padding: 36px 0;
          margin: 40px 0;
          border-top: 1px solid var(--border-subtle);
          border-bottom: 1px solid var(--border-subtle);
        }
        @media (max-width: 768px) {
          .stats-section {
            grid-template-columns: repeat(2, 1fr);
          }
        }
        .stat-box {
          text-align: center;
        }
        .stat-number {
          font-size: 2.2rem;
          font-weight: 800;
          color: var(--color-primary);
          letter-spacing: -0.03em;
          line-height: 1.1;
        }
        .stat-label {
          font-size: 0.85rem;
          color: var(--text-secondary);
          margin-top: 4px;
          font-weight: 500;
        }
        .section-header {
          text-align: center;
          margin-bottom: 36px;
        }
        .section-tag {
          font-size: 0.75rem;
          font-weight: 800;
          letter-spacing: 0.1em;
          color: var(--color-primary);
        }
        .section-title {
          font-size: 2rem;
          font-weight: 800;
          letter-spacing: -0.03em;
          margin-top: 6px;
          color: var(--text-primary);
        }
        .section-subtitle {
          font-size: 0.95rem;
          color: var(--text-secondary);
          margin-top: 6px;
          max-width: 600px;
          margin-left: auto;
          margin-right: auto;
        }
        .steps-section {
          padding: 40px 0;
        }
        .steps-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 20px;
        }
        @media (max-width: 991px) {
          .steps-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
        @media (max-width: 580px) {
          .steps-grid {
            grid-template-columns: 1fr;
          }
        }
        .step-card {
          padding: 24px;
        }
        .step-num {
          font-size: 2rem;
          font-weight: 900;
          color: var(--color-primary);
          opacity: 0.9;
          margin-bottom: 12px;
          line-height: 1;
        }
        .step-title {
          font-size: 1.1rem;
          font-weight: 700;
          margin-bottom: 8px;
          color: var(--text-primary);
        }
        .step-desc {
          font-size: 0.85rem;
          color: var(--text-secondary);
          line-height: 1.5;
        }
        .features-section {
          padding: 40px 0 60px 0;
        }
        .landing-footer {
          margin-top: 60px;
          padding-top: 32px;
          border-top: 1px solid var(--border-subtle);
        }
        .footer-container {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 16px;
        }
      `}</style>
    </div>
  );
};

export default LandingPage;
