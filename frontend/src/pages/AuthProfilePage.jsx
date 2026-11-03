import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { userService } from '../services/api';
import Card from '../components/Card';
import Button from '../components/Button';
import SkillBadge from '../components/SkillBadge';
import Chip from '../components/Chip';

const POPULAR_SKILLS = [
  'React', 'Node.js', 'Python', 'Machine Learning', 'MongoDB',
  'UI/UX', 'Figma', 'Flutter', 'TypeScript', 'Docker',
  'AWS', 'PostgreSQL', 'Go', 'Solidity', 'FastAPI',
  'Deep Learning', 'NLP', 'Data Analysis', 'Cybersecurity', 'Three.js'
];

const AVAILABLE_ROLES = [
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'ML / AI Engineer',
  'UI/UX Designer',
  'DevOps / Cloud Engineer',
  'Data Analyst / Scientist',
  'Mobile App Developer',
  'Blockchain / Web3 Engineer',
  'Cybersecurity Analyst',
];

const AVAILABLE_INTERESTS = [
  'Artificial Intelligence', 'FinTech', 'Healthcare',
  'Web3 & Cryptography', 'Sustainability', 'EdTech',
  'Human-Computer Interaction', 'Distributed Systems', 'Robotics'
];

const AuthProfilePage = () => {
  const { user, login, register, updateUser, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Mode: 'login', 'register', or 'edit_profile'
  const initialMode = isAuthenticated
    ? 'edit_profile'
    : searchParams.get('mode') === 'register'
    ? 'register'
    : 'login';

  const [mode, setMode] = useState(initialMode);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      const paramMode = searchParams.get('mode');
      if (paramMode === 'register') {
        setMode('register');
      } else {
        setMode('login');
      }
    }
  }, [searchParams, isAuthenticated]);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    college: '',
    year: '3rd Year',
    branch: 'Computer Science',
    bio: '',
    avatar: '',
    skills: [],
    interests: [],
    preferredRoles: [],
    availability: {
      type: 'Weekends',
      hoursPerWeek: 15,
    },
    experience: {
      hackathonsAttended: 0,
      githubUrl: '',
      linkedinUrl: '',
    },
  });

  // Skill Input State
  const [skillSearch, setSkillSearch] = useState('');
  const [selectedProficiency, setSelectedProficiency] = useState('Intermediate');

  // Prepopulate form if editing profile
  useEffect(() => {
    if (user && (mode === 'edit_profile' || isAuthenticated)) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        password: '',
        college: user.college || '',
        year: user.year || '3rd Year',
        branch: user.branch || 'Computer Science',
        bio: user.bio || '',
        avatar: user.avatar || '',
        skills: user.skills || [],
        interests: user.interests || [],
        preferredRoles: user.preferredRoles || [],
        availability: user.availability || { type: 'Weekends', hoursPerWeek: 15 },
        experience: user.experience || { hackathonsAttended: 0, githubUrl: '', linkedinUrl: '' },
      });
    }
  }, [user, mode, isAuthenticated]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleNestedChange = (parent, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [parent]: {
        ...prev[parent],
        [field]: value,
      },
    }));
  };

  // Skill handlers
  const handleAddSkill = (skillName) => {
    const cleanName = skillName.trim();
    if (!cleanName) return;

    const alreadyExists = formData.skills.some(
      (s) => (typeof s === 'string' ? s : s.name).toLowerCase() === cleanName.toLowerCase()
    );

    if (alreadyExists) {
      showToast(`${cleanName} is already added!`, 'info');
      return;
    }

    setFormData((prev) => ({
      ...prev,
      skills: [...prev.skills, { name: cleanName, proficiency: selectedProficiency }],
    }));
    setSkillSearch('');
  };

  const handleRemoveSkill = (skillToRemove) => {
    const targetName = typeof skillToRemove === 'string' ? skillToRemove : skillToRemove.name;
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter(
        (s) => (typeof s === 'string' ? s : s.name) !== targetName
      ),
    }));
  };

  // Toggle roles
  const toggleRole = (role) => {
    setFormData((prev) => {
      const exists = prev.preferredRoles.includes(role);
      const newRoles = exists
        ? prev.preferredRoles.filter((r) => r !== role)
        : [...prev.preferredRoles, role];
      return { ...prev, preferredRoles: newRoles };
    });
  };

  // Toggle interests
  const toggleInterest = (interest) => {
    setFormData((prev) => {
      const exists = prev.interests.includes(interest);
      const newInterests = exists
        ? prev.interests.filter((i) => i !== interest)
        : [...prev.interests, interest];
      return { ...prev, interests: newInterests };
    });
  };

  // Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      if (mode === 'login') {
        await login(formData.email, formData.password);
        showToast('Welcome back to HackMate!', 'success');
        navigate('/dashboard');
      } else if (mode === 'register') {
        if (step < 3) {
          setStep(step + 1);
          setLoading(false);
          return;
        }
        await register(formData);
        showToast('Account created and profile initialized!', 'success');
        navigate('/dashboard');
      } else if (mode === 'edit_profile') {
        const res = await userService.updateProfile(formData);
        updateUser(res.data.user);
        showToast('Profile updated successfully!', 'success');
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Operation failed';
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Quick fill demo user
  const handleDemoFill = (email, pwd) => {
    setFormData((prev) => ({
      ...prev,
      email,
      password: pwd,
    }));
  };

  return (
    <div className="auth-profile-page animate-fade-in">
      <div className="auth-container">
        {/* Header Tabs */}
        {!isAuthenticated && (
          <div className="auth-toggle-tabs">
            <button
              type="button"
              className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
              onClick={() => { setMode('login'); setErrorMsg(''); }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
              onClick={() => { setMode('register'); setErrorMsg(''); setStep(1); }}
            >
              Create Account
            </button>
          </div>
        )}

        {/* Edit Profile Banner */}
        {mode === 'edit_profile' && (
          <div className="page-header">
            <h1 className="page-title">Edit Your Profile</h1>
            <p className="page-subtitle">Keep your skills and availability updated for optimal matching score.</p>
          </div>
        )}

        {errorMsg && (
          <div className="error-banner animate-slide-up">
            <span>⚠️ {errorMsg}</span>
          </div>
        )}

        {/* Step Indicators for Registration / Profile */}
        {(mode === 'register' || mode === 'edit_profile') && (
          <div className="step-indicators">
            <button
              type="button"
              className={`step-bubble ${step === 1 ? 'active' : step > 1 ? 'completed' : ''}`}
              onClick={() => setStep(1)}
            >
              1. Basic Info
            </button>
            <button
              type="button"
              className={`step-bubble ${step === 2 ? 'active' : step > 2 ? 'completed' : ''}`}
              onClick={() => setStep(2)}
            >
              2. Skills & Roles
            </button>
            <button
              type="button"
              className={`step-bubble ${step === 3 ? 'active' : ''}`}
              onClick={() => setStep(3)}
            >
              3. Availability & Bio
            </button>
          </div>
        )}

        <Card className="auth-card">
          <form onSubmit={handleSubmit}>
            {/* LOGIN FORM */}
            {mode === 'login' && (
              <div className="animate-slide-up">
                <div style={{ marginBottom: 20 }}>
                  <h2 style={{ fontSize: '1.4rem', fontWeight: 800 }}>Sign in to HackMate</h2>
                  <p style={{ color: 'var(--text-tertiary)', fontSize: '0.88rem', marginTop: 4 }}>
                    Access your teams, competitions, and teammate recommendations.
                  </p>
                </div>

                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    required
                    placeholder="student@college.edu"
                    className="input-field"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Password</label>
                  <input
                    type="password"
                    name="password"
                    required
                    placeholder="••••••••"
                    className="input-field"
                    value={formData.password}
                    onChange={handleChange}
                  />
                </div>

                <Button type="submit" variant="primary" loading={loading} style={{ width: '100%', marginTop: 12 }}>
                  Sign In →
                </Button>

                {/* Quick login helper */}
                <div style={{ marginTop: 24, paddingTop: 16, borderTop: '1px solid var(--border-subtle)' }}>
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-tertiary)' }}>
                    QUICK FILL DEMO CREDENTIALS:
                  </span>
                  <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="demo-pill"
                      onClick={() => handleDemoFill('aarav@hackmate.dev', 'Student@123')}
                    >
                      Aarav (Leader)
                    </button>
                    <button
                      type="button"
                      className="demo-pill"
                      onClick={() => handleDemoFill('rohan@hackmate.dev', 'Student@123')}
                    >
                      Rohan (Candidate)
                    </button>
                    <button
                      type="button"
                      className="demo-pill"
                      onClick={() => handleDemoFill('admin@hackmate.dev', 'Admin@123')}
                    >
                      Admin
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* MULTI-STEP REGISTRATION / PROFILE */}
            {(mode === 'register' || mode === 'edit_profile') && (
              <>
                {/* STEP 1: Basic Info */}
                {step === 1 && (
                  <div className="animate-slide-up">
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 16 }}>
                      Personal & Academic Details
                    </h3>

                    <div className="grid-2">
                      <div className="form-group">
                        <label className="form-label">Full Name *</label>
                        <input
                          type="text"
                          name="name"
                          required
                          placeholder="e.g. Aarav Sharma"
                          className="input-field"
                          value={formData.name}
                          onChange={handleChange}
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Email Address *</label>
                        <input
                          type="email"
                          name="email"
                          required
                          disabled={mode === 'edit_profile'}
                          placeholder="aarav@college.edu"
                          className="input-field"
                          value={formData.email}
                          onChange={handleChange}
                        />
                      </div>
                    </div>

                    {mode === 'register' && (
                      <div className="form-group">
                        <label className="form-label">Password * (min 6 characters)</label>
                        <input
                          type="password"
                          name="password"
                          required
                          placeholder="••••••••"
                          className="input-field"
                          value={formData.password}
                          onChange={handleChange}
                        />
                      </div>
                    )}

                    <div className="grid-3">
                      <div className="form-group">
                        <label className="form-label">College / University</label>
                        <input
                          type="text"
                          name="college"
                          placeholder="e.g. IIT Bombay, BITS Pilani"
                          className="input-field"
                          value={formData.college}
                          onChange={handleChange}
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Academic Year</label>
                        <select
                          name="year"
                          className="input-field"
                          value={formData.year}
                          onChange={handleChange}
                        >
                          <option value="1st Year">1st Year</option>
                          <option value="2nd Year">2nd Year</option>
                          <option value="3rd Year">3rd Year</option>
                          <option value="4th Year">4th Year</option>
                          <option value="Masters / PhD">Masters / PhD</option>
                        </select>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Branch / Major</label>
                        <input
                          type="text"
                          name="branch"
                          placeholder="e.g. Computer Science, AI"
                          className="input-field"
                          value={formData.branch}
                          onChange={handleChange}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 2: Skills & Preferred Roles */}
                {step === 2 && (
                  <div className="animate-slide-up">
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 16 }}>
                      Skills & Technical Roles
                    </h3>

                    {/* Skill Search & Add */}
                    <div className="form-group">
                      <label className="form-label">Add Your Skills</label>
                      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                        <input
                          type="text"
                          placeholder="Search or type a skill (e.g. Python, React)..."
                          className="input-field"
                          style={{ flex: 1, minWidth: 200 }}
                          value={skillSearch}
                          onChange={(e) => setSkillSearch(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddSkill(skillSearch);
                            }
                          }}
                        />

                        <select
                          className="input-field"
                          style={{ width: 'auto' }}
                          value={selectedProficiency}
                          onChange={(e) => setSelectedProficiency(e.target.value)}
                        >
                          <option value="Beginner">Beginner (1 dot)</option>
                          <option value="Intermediate">Intermediate (2 dots)</option>
                          <option value="Advanced">Advanced (3 dots)</option>
                        </select>

                        <Button
                          type="button"
                          variant="secondary"
                          onClick={() => handleAddSkill(skillSearch)}
                        >
                          + Add Skill
                        </Button>
                      </div>

                      {/* Popular Quick Suggestions */}
                      <div style={{ marginTop: 10 }}>
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-tertiary)', fontWeight: 600 }}>
                          Popular:
                        </span>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
                          {POPULAR_SKILLS.slice(0, 10).map((skill) => (
                            <button
                              key={skill}
                              type="button"
                              className="skill-suggestion-pill"
                              onClick={() => handleAddSkill(skill)}
                            >
                              + {skill}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Current Selected Skills */}
                    <div style={{ marginTop: 16, marginBottom: 24 }}>
                      <label className="form-label">Selected Skills ({formData.skills.length})</label>
                      {formData.skills.length === 0 ? (
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)', fontStyle: 'italic' }}>
                          No skills added yet. Add at least 2 skills for accurate matching.
                        </p>
                      ) : (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
                          {formData.skills.map((skill, index) => (
                            <SkillBadge
                              key={index}
                              skill={skill}
                              status="neutral"
                              onRemove={() => handleRemoveSkill(skill)}
                            />
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Preferred Roles */}
                    <div className="form-group">
                      <label className="form-label">Preferred Roles (Select all that fit)</label>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
                        {AVAILABLE_ROLES.map((role) => {
                          const isSelected = formData.preferredRoles.includes(role);
                          return (
                            <Chip
                              key={role}
                              variant={isSelected ? 'primary' : 'neutral'}
                              onClick={() => toggleRole(role)}
                              style={{ cursor: 'pointer' }}
                            >
                              {isSelected ? '✓ ' : ''}{role}
                            </Chip>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 3: Availability, Interests & Experience */}
                {step === 3 && (
                  <div className="animate-slide-up">
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 16 }}>
                      Availability & Past Experience
                    </h3>

                    <div className="grid-2">
                      <div className="form-group">
                        <label className="form-label">Schedule Availability</label>
                        <select
                          className="input-field"
                          value={formData.availability.type}
                          onChange={(e) => handleNestedChange('availability', 'type', e.target.value)}
                        >
                          <option value="Flexible">Flexible (Anytime)</option>
                          <option value="Weekends">Weekends Only</option>
                          <option value="Weekdays">Weekdays Only</option>
                          <option value="Full-time">Full-time Hack Mode</option>
                        </select>
                      </div>

                      <div className="form-group">
                        <label className="form-label">
                          Hours per week: <strong>{formData.availability.hoursPerWeek} hrs</strong>
                        </label>
                        <input
                          type="range"
                          min="5"
                          max="40"
                          step="5"
                          value={formData.availability.hoursPerWeek}
                          onChange={(e) => handleNestedChange('availability', 'hoursPerWeek', Number(e.target.value))}
                          style={{ accentColor: 'var(--color-primary)', marginTop: 8 }}
                        />
                      </div>
                    </div>

                    {/* Interests Overlap */}
                    <div className="form-group">
                      <label className="form-label">Domain Interests</label>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
                        {AVAILABLE_INTERESTS.map((interest) => {
                          const isSelected = formData.interests.includes(interest);
                          return (
                            <Chip
                              key={interest}
                              variant={isSelected ? 'matched' : 'neutral'}
                              onClick={() => toggleInterest(interest)}
                              style={{ cursor: 'pointer' }}
                            >
                              {isSelected ? '★ ' : ''}{interest}
                            </Chip>
                          );
                        })}
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Short Bio</label>
                      <textarea
                        name="bio"
                        rows="3"
                        placeholder="Tell potential teammates about your superpower and what you enjoy building..."
                        className="input-field"
                        value={formData.bio}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="grid-2">
                      <div className="form-group">
                        <label className="form-label">Past Hackathons Attended</label>
                        <input
                          type="number"
                          min="0"
                          max="50"
                          className="input-field"
                          value={formData.experience.hackathonsAttended}
                          onChange={(e) => handleNestedChange('experience', 'hackathonsAttended', Number(e.target.value))}
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">GitHub URL</label>
                        <input
                          type="url"
                          placeholder="https://github.com/yourhandle"
                          className="input-field"
                          value={formData.experience.githubUrl || ''}
                          onChange={(e) => handleNestedChange('experience', 'githubUrl', e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Step Navigation Buttons */}
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 24, gap: 12 }}>
                  {step > 1 ? (
                    <Button type="button" variant="secondary" onClick={() => setStep(step - 1)}>
                      ← Previous
                    </Button>
                  ) : <div />}

                  {step < 3 ? (
                    <Button type="button" variant="primary" onClick={() => setStep(step + 1)}>
                      Next Step →
                    </Button>
                  ) : (
                    <Button type="submit" variant="primary" loading={loading}>
                      {mode === 'edit_profile' ? 'Save Profile Changes' : 'Complete Setup & Finish'}
                    </Button>
                  )}
                </div>
              </>
            )}
          </form>
        </Card>
      </div>

      <style>{`
        .auth-profile-page {
          max-width: 820px;
          margin: 20px auto;
          padding: 20px 16px;
        }
        .auth-toggle-tabs {
          display: flex;
          background: var(--bg-surface-secondary);
          padding: 5px;
          border-radius: var(--radius-pill);
          margin-bottom: 24px;
        }
        .auth-tab {
          flex: 1;
          padding: 10px;
          border-radius: var(--radius-pill);
          font-weight: 700;
          font-size: 0.92rem;
          color: var(--text-secondary);
          transition: all var(--transition-fast);
        }
        .auth-tab.active {
          background: var(--bg-surface);
          color: var(--text-primary);
          box-shadow: var(--shadow-sm);
        }
        .step-indicators {
          display: flex;
          gap: 10px;
          margin-bottom: 20px;
        }
        .step-bubble {
          flex: 1;
          padding: 10px;
          border-radius: var(--radius-pill);
          font-size: 0.85rem;
          font-weight: 700;
          background: var(--bg-surface-secondary);
          color: var(--text-tertiary);
          transition: all var(--transition-fast);
        }
        .step-bubble.active {
          background: var(--color-primary);
          color: #FFF;
          box-shadow: var(--shadow-glow);
        }
        .step-bubble.completed {
          background: var(--color-matched-bg);
          color: var(--color-matched-text);
        }
        .auth-card {
          padding: 32px;
        }
        .error-banner {
          padding: 12px 18px;
          background: var(--color-missing-bg);
          color: var(--color-missing-text);
          border-radius: var(--radius-md);
          font-size: 0.88rem;
          font-weight: 600;
          margin-bottom: 20px;
          border: 1px solid var(--color-missing-border);
        }
        .demo-pill {
          padding: 6px 12px;
          border-radius: var(--radius-pill);
          background: var(--bg-surface-secondary);
          font-size: 0.78rem;
          font-weight: 600;
          color: var(--text-primary);
          border: 1px solid var(--border-medium);
          transition: all var(--transition-fast);
        }
        .demo-pill:hover {
          background: var(--color-primary-tint);
          color: var(--color-primary);
        }
        .skill-suggestion-pill {
          padding: 4px 10px;
          border-radius: var(--radius-pill);
          background: var(--bg-surface-secondary);
          font-size: 0.75rem;
          font-weight: 600;
          color: var(--text-secondary);
          border: 1px solid var(--border-subtle);
          transition: all var(--transition-fast);
        }
        .skill-suggestion-pill:hover {
          background: var(--border-medium);
          color: var(--text-primary);
        }
      `}</style>
    </div>
  );
};

export default AuthProfilePage;
