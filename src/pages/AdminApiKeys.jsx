import { useCallback, useEffect, useState } from 'react';
import {
  Check,
  ChevronRight,
  Copy,
  Home,
  KeyRound,
  Plus,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import { useAuth } from '../context/AuthContext';
import { API_BASE, apiRequest } from '../services/api';
import './StrategyManagement.css';

export default function AdminApiKeys() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [endpoint, setEndpoint] = useState('');
  const [apiKeys, setApiKeys] = useState([]);
  const [newKeyName, setNewKeyName] = useState('');
  const [generatedPlainKey, setGeneratedPlainKey] = useState('');
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [testing, setTesting] = useState(false);
  const [copiedText, setCopiedText] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadKeys = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/admin/api-keys');
      setEndpoint(res.endpoint || `${window.location.origin}/api/external/new-leads`);
      setApiKeys(res.keys || []);
    } catch (err) {
      setError(err.message || 'Failed to load API keys.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadKeys();
  }, [loadKeys]);

  const handleCopy = async (text, tag) => {
    await navigator.clipboard?.writeText(text);
    setCopiedText(tag);
    setTimeout(() => setCopiedText(''), 1600);
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!newKeyName.trim()) return;
    setCreating(true);
    setError('');
    setNotice('');
    try {
      const res = await apiRequest('/admin/api-keys', {
        method: 'POST',
        body: JSON.stringify({ name: newKeyName.trim() }),
      });
      setGeneratedPlainKey(res.plain_key || '');
      setNewKeyName('');
      setNotice('New API key generated! Copy it now and share it with your external website.');
      await loadKeys();
    } catch (err) {
      setError(err.message || 'Could not generate API key.');
    } finally {
      setCreating(false);
    }
  };

  const handleToggle = async (item) => {
    try {
      await apiRequest(`/admin/api-keys/${item.id}/toggle`, { method: 'PATCH' });
      await loadKeys();
    } catch (err) {
      setError(err.message || 'Failed to update API key status.');
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Revoke and delete API key "${item.name}"?`)) return;
    try {
      await apiRequest(`/admin/api-keys/${item.id}`, { method: 'DELETE' });
      await loadKeys();
    } catch (err) {
      setError(err.message || 'Failed to delete API key.');
    }
  };

  const handleSendTestLead = async () => {
    if (!generatedPlainKey) {
      setError('Generate a new API key first to run a live test from here.');
      return;
    }
    setTesting(true);
    setError('');
    setNotice('');
    try {
      const res = await fetch(`${API_BASE}/external/new-leads`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          'X-API-Key': generatedPlainKey,
        },
        body: JSON.stringify({
          user_id: user?.main_panel_user_id || String(user?.id || 'MEM-1001'),
          name: 'Test External Lead',
          mobile: '+91 9876543210',
          email: 'lead@example.com',
          city: 'Jaipur',
          state: 'Rajasthan',
          country: 'India',
          requirement: 'Need CRM + Marketing Automation software.',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Test request failed.');
      setNotice('Test lead sent successfully! Check Lead Generation → New Leads.');
      await loadKeys();
    } catch (err) {
      setError(err.message || 'Failed to send test lead.');
    } finally {
      setTesting(false);
    }
  };

  const sampleJson = JSON.stringify(
    {
      user_id: user?.main_panel_user_id || 'MEM-1002',
      name: 'Rohit Sharma',
      mobile: '9876543210',
      email: 'rohit@company.com',
      city: 'Delhi',
      state: 'Delhi',
      country: 'India',
      requirement: 'Need custom billing & inventory software.',
    },
    null,
    2,
  );

  return (
    <AppLayout>
      <div className="breadcrumb-trail">
        <button type="button" className="breadcrumb-link" onClick={() => navigate('/dashboard')}>
          <Home size={12} />
          <span>Home</span>
        </button>
        <ChevronRight size={12} />
        <span>Administration</span>
        <ChevronRight size={12} />
        <span className="breadcrumb-current">External API Keys</span>
      </div>

      <div className="page-header">
        <div className="page-header-left">
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 8,
              backgroundColor: 'var(--primary-soft)',
              border: '1px solid #c7d2fe',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--primary)',
            }}
          >
            <KeyRound size={18} />
          </div>
          <div>
            <h1 className="page-title">External API Keys (Root Admin)</h1>
            <p style={{ margin: '2px 0 0', fontSize: 12.5, color: 'var(--text-muted)' }}>
              Generate and manage API keys for external websites to push leads into New Leads.
            </p>
          </div>
        </div>
      </div>

      {error && <div className="alert-error" style={{ marginBottom: 14 }}>{error}</div>}
      {notice && (
        <div
          style={{
            marginBottom: 14,
            padding: '10px 14px',
            borderRadius: 8,
            backgroundColor: '#ecfdf5',
            border: '1px solid #a7f3d0',
            color: '#065f46',
            fontSize: 13,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span>{notice}</span>
          <button type="button" className="icon-btn" onClick={() => setNotice('')}>
            <X size={14} />
          </button>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1.15fr 0.85fr', gap: 18, marginBottom: 18, alignItems: 'start' }}>
        <div className="surface-card" style={{ padding: 20 }}>
          <h2 style={{ margin: '0 0 12px', fontSize: 15, fontWeight: 600 }}>Generate New API Key</h2>

          <div className="form-group">
            <label className="form-label">Lead Capture Endpoint (POST)</label>
            <div style={{ display: 'flex', gap: 6 }}>
              <input type="text" className="form-input" readOnly value={endpoint} placeholder="API Endpoint URL" />
              <button type="button" className="btn btn-outline" onClick={() => handleCopy(endpoint, 'endpoint')}>
                {copiedText === 'endpoint' ? <Check size={14} color="var(--success)" /> : <Copy size={14} />}
              </button>
            </div>
          </div>

          <form onSubmit={handleGenerate}>
            <div className="form-group" style={{ marginBottom: 10 }}>
              <label className="form-label">Website / App Label *</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Main Company Website"
                  value={newKeyName}
                  onChange={(e) => setNewKeyName(e.target.value)}
                  required
                />
                <button type="submit" className="btn btn-primary" disabled={creating} style={{ flexShrink: 0 }}>
                  <Plus size={14} />
                  <span>{creating ? 'Generating...' : 'Generate Key'}</span>
                </button>
              </div>
            </div>
          </form>

          {generatedPlainKey && (
            <div style={{ padding: 12, borderRadius: 8, background: '#ecfdf5', border: '1px solid #86efac', marginTop: 10 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#166534', marginBottom: 6 }}>
                Copy this key now (it will not be shown again):
              </div>
              <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
                <input type="text" className="form-input" readOnly value={generatedPlainKey} placeholder="Generated API Key" />
                <button type="button" className="btn btn-outline" onClick={() => handleCopy(generatedPlainKey, 'key')}>
                  {copiedText === 'key' ? <Check size={14} color="var(--success)" /> : <Copy size={14} />}
                </button>
              </div>
              <button type="button" className="btn btn-primary" onClick={handleSendTestLead} disabled={testing}>
                <Send size={13} />
                <span>{testing ? 'Sending Test...' : 'Send Test Lead with This Key'}</span>
              </button>
            </div>
          )}
        </div>

        <div className="surface-card" style={{ padding: 20 }}>
          <h2 style={{ margin: '0 0 8px', fontSize: 15, fontWeight: 600 }}>Integration Payload</h2>
          <p style={{ margin: '0 0 10px', fontSize: 12.5, color: 'var(--text-muted)' }}>
            Pass the key in header <code>X-API-Key: YOUR_KEY</code> with this JSON body:
          </p>
          <pre
            style={{
              margin: 0,
              padding: '12px 14px',
              borderRadius: 8,
              background: '#0f172a',
              color: '#e2e8f0',
              fontSize: 12,
              overflowX: 'auto',
            }}
          >
            {sampleJson}
          </pre>
        </div>
      </div>

      <div className="surface-card">
        <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-color)', fontWeight: 600, fontSize: 14 }}>
          Issued API Keys ({apiKeys.length})
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Website / Label</th>
                <th>Key Preview</th>
                <th>Status</th>
                <th>Requests</th>
                <th>Last Used</th>
                <th style={{ textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>
                    Loading API keys...
                  </td>
                </tr>
              ) : apiKeys.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: 28, color: 'var(--text-muted)' }}>
                    No API keys generated yet. Create one above to connect your external websites.
                  </td>
                </tr>
              ) : (
                apiKeys.map((k, idx) => (
                  <tr key={k.id}>
                    <td>{idx + 1}</td>
                    <td style={{ fontWeight: 600 }}>{k.name}</td>
                    <td><code>{k.key_preview}</code></td>
                    <td>
                      <button
                        type="button"
                        className={`status-pill ${k.is_active ? 'status-completed' : 'status-blocked'}`}
                        style={{ border: 'none', cursor: 'pointer', fontSize: 11.5 }}
                        onClick={() => handleToggle(k)}
                      >
                        {k.is_active ? 'Active' : 'Disabled'}
                      </button>
                    </td>
                    <td>{k.requests_count ?? 0}</td>
                    <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {k.last_used_at ? new Date(k.last_used_at).toLocaleString() : 'Never'}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        className="icon-btn"
                        title="Revoke Key"
                        style={{ color: '#dc2626' }}
                        onClick={() => handleDelete(k)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AppLayout>
  );
}
