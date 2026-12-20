import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { BrandLogo } from '../components/BrandLogo.jsx';

const DEMO_ACCOUNTS = [
  {
    role: 'manager',
    label: 'Manager Account',
    name: 'Swarlaxmi Dhamale · Ops',
    email: 'swarlaxmi.dhamale@approvedesk.io',
    password: 'Manager@123',
  },
  {
    role: 'employee',
    label: 'Employee Account',
    name: 'Rohan Kulkarni · Ops',
    email: 'rohan.kulkarni@approvedesk.io',
    password: 'Employee@123',
  },
];

export function LoginPage() {
  const { login, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('employee');
  const [department, setDepartment] = useState('Operations');
  const [jobTitle, setJobTitle] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (mode === 'login') {
        const loggedIn = await login(email, password);
        showToast(`Welcome back, ${loggedIn.name}!`, 'success');
      } else {
        const created = await register({
          name,
          email,
          password,
          role,
          department,
          jobTitle,
        });
        showToast(`Account created for ${created.name}.`, 'success');
      }
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemo(account) {
    setMode('login');
    setEmail(account.email);
    setPassword(account.password);
    setError('');
  }

  return (
    <div className="auth-page">
      <section className="auth-hero">
        <BrandLogo showTagline light />

        <div className="auth-hero-content">
          <div className="auth-eyebrow">
            <ShieldCheck size={14} />
            Internal Request & Approval Tool
          </div>
          <h1 className="auth-hero-title">Track business requests without the email back-and-forth.</h1>
          <p className="auth-hero-sub">
            ApproveDesk gives employees one simple form to submit requests and managers a clear
            queue to approve, reject, and leave comments — with the full history saved.
          </p>

          <div className="hero-workflow-card">
            <div className="hero-workflow-step">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 7,
                    background: 'rgba(59,130,246,0.22)',
                    color: '#93C5FD',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <UserCheck size={15} />
                </span>
                <div>
                  <div style={{ fontWeight: 600, color: '#FFFFFF' }}>Office supplies restock</div>
                  <div style={{ fontSize: 12, color: '#94A3B8' }}>Submitted by Rohan Kulkarni</div>
                </div>
              </div>
              <span className="tabular" style={{ fontWeight: 700, color: '#FFFFFF' }}>
                ₹5,000
              </span>
            </div>

            <div className="hero-workflow-step">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 7,
                    background: 'rgba(245,158,11,0.2)',
                    color: '#FCD34D',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Clock size={15} />
                </span>
                <div>
                  <div style={{ fontWeight: 600, color: '#FFFFFF' }}>Manager review</div>
                  <div style={{ fontSize: 12, color: '#94A3B8' }}>
                    Swarlaxmi Dhamale · Operations Manager
                  </div>
                </div>
              </div>
              <span
                style={{
                  fontSize: 11.5,
                  fontWeight: 600,
                  color: '#FCD34D',
                }}
              >
                Verified
              </span>
            </div>

            <div className="hero-workflow-step">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 7,
                    background: 'rgba(16,185,129,0.2)',
                    color: '#6EE7B7',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <CheckCircle2 size={15} />
                </span>
                <div>
                  <div style={{ fontWeight: 600, color: '#FFFFFF' }}>Decision logged to history</div>
                  <div style={{ fontSize: 12, color: '#94A3B8' }}>
                    “Approved. Use registered vendor portal.”
                  </div>
                </div>
              </div>
              <span style={{ fontSize: 11.5, fontWeight: 600, color: '#6EE7B7' }}>Approved</span>
            </div>
          </div>
        </div>

        <div className="hero-stats">
          <div>
            <div className="hero-stat-val">Role Login</div>
            <div className="hero-stat-lbl">Employee & Manager</div>
          </div>
          <div>
            <div className="hero-stat-val">History</div>
            <div className="hero-stat-lbl">Every decision logged</div>
          </div>
          <div>
            <div className="hero-stat-val">INR (₹)</div>
            <div className="hero-stat-lbl">Clear spend tracking</div>
          </div>
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <div style={{ marginBottom: 22 }}>
            <h2
              style={{
                margin: 0,
                fontSize: 22,
                fontWeight: 800,
                letterSpacing: '-0.02em',
                color: 'var(--text-primary)',
              }}
            >
              {mode === 'login' ? 'Sign in to ApproveDesk' : 'Create your account'}
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--text-muted)' }}>
              {mode === 'login'
                ? 'Access your employee portal or manager approval console.'
                : 'Register to start submitting or reviewing business requests.'}
            </p>
          </div>

          <div className="auth-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
              onClick={() => {
                setMode('login');
                setError('');
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
              onClick={() => {
                setMode('register');
                setError('');
              }}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div className="alert alert-error">
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {mode === 'register' && (
              <div className="form-group">
                <label htmlFor="auth-name" className="form-label">
                  Full name
                </label>
                <input
                  id="auth-name"
                  className="form-control"
                  type="text"
                  placeholder="e.g. Sneha Patil"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="form-group">
              <label htmlFor="auth-email" className="form-label">
                Work email
              </label>
              <input
                id="auth-email"
                className="form-control"
                type="email"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="auth-password" className="form-label">
                Password
              </label>
              <input
                id="auth-password"
                className="form-control"
                type="password"
                placeholder={mode === 'register' ? 'Minimum 6 characters' : 'Enter your password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={mode === 'register' ? 6 : undefined}
                required
              />
            </div>

            {mode === 'register' && (
              <>
                <div className="form-row-2">
                  <div className="form-group">
                    <label htmlFor="auth-role" className="form-label">
                      Account role
                    </label>
                    <select
                      id="auth-role"
                      className="form-control"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                    >
                      <option value="employee">Employee</option>
                      <option value="manager">Manager</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label htmlFor="auth-dept" className="form-label">
                      Department
                    </label>
                    <input
                      id="auth-dept"
                      className="form-control"
                      type="text"
                      placeholder="Operations"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label htmlFor="auth-title" className="form-label">
                    Job title <span className="form-optional">Optional</span>
                  </label>
                  <input
                    id="auth-title"
                    className="form-control"
                    type="text"
                    placeholder={role === 'manager' ? 'e.g. Finance Manager' : 'e.g. Associate'}
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '11px 16px', marginTop: 4 }}
              disabled={submitting}
            >
              {submitting
                ? mode === 'login'
                  ? 'Signing in...'
                  : 'Creating account...'
                : mode === 'login'
                  ? 'Sign In'
                  : 'Create Account'}
              {!submitting && <ArrowRight size={16} />}
            </button>
          </form>

          <div className="demo-section">
            <p className="demo-title">Quick Demo Credentials (click to autofill)</p>
            <div className="demo-grid">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  className="demo-btn"
                  onClick={() => fillDemo(acc)}
                >
                  <div className={`demo-btn-role ${acc.role}`}>{acc.label}</div>
                  <div className="demo-btn-name">{acc.name}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
