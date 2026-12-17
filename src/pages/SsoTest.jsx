import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, ExternalLink, RefreshCw } from 'lucide-react';
import AuthLayout from '../components/auth/AuthLayout';
import { apiRequest } from '../services/api';

export default function SsoTest() {
  const [member, setMember] = useState({
    member_id: 'MEM-1001',
    name: 'Abhay Sahany',
    email: 'abhay@mainpanel.test',
    phone: '+91 84399 92660',
    business_name: 'Sargi Boutique Shop',
  });
  const [generatedUrl, setGeneratedUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (field) => (e) => {
    setMember((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const params = new URLSearchParams(member).toString();
      const res = await apiRequest(`/sso/test-link?${params}`);
      setGeneratedUrl(res.sso_url || '');
    } catch (err) {
      setError(err.message || 'Could not generate testing link.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!generatedUrl) return;
    navigator.clipboard?.writeText(generatedUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <AuthLayout
      title="SSO Testing Link Generator"
      subtitle="Simulate a logged-in user from your Main Panel (member_details table) clicking to auto-login."
      stepLabel="Dev Test"
      stepNumber="★"
    >
      {error && <div className="alert-error">{error}</div>}

      <form onSubmit={handleGenerate}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div className="form-group">
            <label className="form-label" htmlFor="test-member-id">
              member_details.id
            </label>
            <input
              id="test-member-id"
              type="text"
              className="form-input"
              placeholder="e.g. MEM-1001"
              value={member.member_id}
              onChange={handleChange('member_id')}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="test-name">
              Name
            </label>
            <input
              id="test-name"
              type="text"
              className="form-input"
              placeholder="e.g. Abhay Sahany"
              value={member.name}
              onChange={handleChange('name')}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="test-email">
            Email
          </label>
          <input
            id="test-email"
            type="email"
            className="form-input"
            placeholder="e.g. abhay@mainpanel.test"
            value={member.email}
            onChange={handleChange('email')}
            required
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div className="form-group">
            <label className="form-label" htmlFor="test-phone">
              Phone
            </label>
            <input
              id="test-phone"
              type="text"
              className="form-input"
              placeholder="e.g. +91 84399 92660"
              value={member.phone}
              onChange={handleChange('phone')}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="test-business">
              Business Name
            </label>
            <input
              id="test-business"
              type="text"
              className="form-input"
              placeholder="e.g. Sargi Boutique Shop"
              value={member.business_name}
              onChange={handleChange('business_name')}
            />
          </div>
        </div>

        <div className="auth-submit-row">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            <RefreshCw size={15} />
            <span>{loading ? 'Generating...' : 'Generate Testing Link'}</span>
          </button>
        </div>
      </form>

      {generatedUrl && (
        <div
          style={{
            marginTop: 20,
            padding: 14,
            borderRadius: 'var(--radius-card)',
            border: '1px solid var(--border-color)',
            background: 'var(--bg-canvas)',
          }}
        >
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 }}>
            Generated One-Time SSO Link (valid for 60s):
          </div>
          <div
            style={{
              fontSize: 11.5,
              fontFamily: 'monospace',
              wordBreak: 'break-all',
              background: '#fff',
              padding: 10,
              borderRadius: 4,
              border: '1px solid var(--border-color)',
              marginBottom: 12,
            }}
          >
            {generatedUrl}
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <a href={generatedUrl} className="btn btn-primary" style={{ textDecoration: 'none' }}>
              <ExternalLink size={15} />
              <span>Click to Test Auto-Login</span>
            </a>
            <button type="button" className="btn btn-ghost" onClick={handleCopy}>
              {copied ? <Check size={15} color="var(--success)" /> : <Copy size={15} />}
              <span>{copied ? 'Copied' : 'Copy Link'}</span>
            </button>
          </div>
        </div>
      )}

      <div className="auth-footer-switch">
        <span>Want to sign in with ID &amp; password?</span>
        <Link to="/login" style={{ fontWeight: 500 }}>
          Back to Login
        </Link>
      </div>
    </AuthLayout>
  );
}
