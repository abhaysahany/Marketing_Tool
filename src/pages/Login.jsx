import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ExternalLink, ShieldCheck, User } from 'lucide-react';
import AuthLayout from '../components/auth/AuthLayout';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

const TEST_ACCOUNTS = {
  root: {
    member_id: 'MEM-1001',
    name: 'Root Admin',
    email: 'admin@mainpanel.test',
    password: 'root@123',
    business_name: 'Main Panel HQ',
    role: 'Root Admin',
  },
  simple: {
    member_id: 'MEM-2001',
    name: 'Simple User',
    email: 'user@mainpanel.test',
    password: 'user@123',
    business_name: 'Sargi Boutique Shop',
    role: 'Marketer',
  },
};

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [ssoTestingType, setSsoTestingType] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await login({ email, password, remember });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to sign in. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickSso = async (type) => {
    const account = TEST_ACCOUNTS[type];
    setError('');
    setSsoTestingType(type);
    try {
      const params = new URLSearchParams({
        member_id: account.member_id,
        name: account.name,
        email: account.email,
        business_name: account.business_name,
        role: account.role,
      }).toString();
      const res = await apiRequest(`/sso/test-link?${params}`);
      if (res.sso_url) {
        const url = new URL(res.sso_url);
        navigate(`${url.pathname}${url.search}`);
      }
    } catch (err) {
      setError(err.message || 'Could not generate test SSO link.');
    } finally {
      setSsoTestingType('');
    }
  };

  const fillCredentials = (type) => {
    const account = TEST_ACCOUNTS[type];
    setEmail(account.email);
    setPassword(account.password);
    setError('');
  };

  return (
    <AuthLayout
      title="Welcome back!"
      subtitle="Sign in with your Main Panel ID & password, or launch directly from the Main Panel."
      stepLabel="Sign In"
      stepNumber="1"
    >
      {error && <div className="alert-error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label" htmlFor="login-email">
            Email Address (Main Panel ID)
          </label>
          <input
            id="login-email"
            type="email"
            className="form-input"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoFocus
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="login-password">
            Password
          </label>
          <input
            id="login-password"
            type="password"
            className="form-input"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <div className="auth-actions-row">
          <label className="auth-remember">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
            <span>Keep me signed in</span>
          </label>
          <Link to="/register">Create new account</Link>
        </div>

        <div className="auth-submit-row">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </form>

      {/* Temporary Testing Panel: Root ID & Simple ID Credentials + Quick SSO */}
      <div
        style={{
          marginTop: 22,
          padding: 14,
          borderRadius: 'var(--radius-card)',
          border: '1px solid var(--border-color)',
          backgroundColor: 'var(--bg-canvas)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 10,
          }}
        >
          <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>
            Testing Credentials &amp; Quick SSO
          </span>
          <Link to="/sso-test" style={{ fontSize: 12, fontWeight: 500 }}>
            Custom member_details
          </Link>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {/* Root ID Card */}
          <div
            style={{
              padding: 10,
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid #c7d2fe',
              borderRadius: 'var(--radius-input)',
              fontSize: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, color: 'var(--primary)', marginBottom: 4 }}>
              <ShieldCheck size={14} />
              <span>Root ID ({TEST_ACCOUNTS.root.member_id})</span>
            </div>
            <div style={{ color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              <div>Email: <strong>{TEST_ACCOUNTS.root.email}</strong></div>
              <div>Pass: <strong>{TEST_ACCOUNTS.root.password}</strong></div>
            </div>
            <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => fillCredentials('root')}
                style={{ height: 28, padding: '0 8px', fontSize: 11.5 }}
              >
                Fill
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => handleQuickSso('root')}
                disabled={Boolean(ssoTestingType)}
                style={{ height: 28, padding: '0 8px', fontSize: 11.5 }}
              >
                <ExternalLink size={12} />
                <span>{ssoTestingType === 'root' ? 'Loading...' : 'Root SSO'}</span>
              </button>
            </div>
          </div>

          {/* Simple User Card */}
          <div
            style={{
              padding: 10,
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-input)',
              fontSize: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>
              <User size={14} />
              <span>Simple ID ({TEST_ACCOUNTS.simple.member_id})</span>
            </div>
            <div style={{ color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              <div>Email: <strong>{TEST_ACCOUNTS.simple.email}</strong></div>
              <div>Pass: <strong>{TEST_ACCOUNTS.simple.password}</strong></div>
            </div>
            <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => fillCredentials('simple')}
                style={{ height: 28, padding: '0 8px', fontSize: 11.5 }}
              >
                Fill
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => handleQuickSso('simple')}
                disabled={Boolean(ssoTestingType)}
                style={{ height: 28, padding: '0 8px', fontSize: 11.5 }}
              >
                <ExternalLink size={12} />
                <span>{ssoTestingType === 'simple' ? 'Loading...' : 'Simple SSO'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </AuthLayout>
  );
}
