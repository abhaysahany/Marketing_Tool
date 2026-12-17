import { useCallback, useEffect, useState } from 'react';
import {
  Check,
  ChevronRight,
  Code2,
  Copy,
  Eye,
  Home,
  Inbox,
  KeyRound,
  Plus,
  RefreshCw,
  Search,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import { useAuth } from '../context/AuthContext';
import { API_BASE, apiRequest } from '../services/api';
import './StrategyManagement.css';

const STATUS_OPTIONS = ['New', 'Contacted', 'Qualified', 'Converted', 'Closed'];

function statusBadgeClass(val) {
  const s = String(val || '').toLowerCase();
  if (s === 'converted' || s === 'qualified') return 'status-completed';
  if (s === 'closed') return 'status-blocked';
  if (s === 'contacted') return 'status-medium';
  return 'status-planned';
}

export default function NewLeads() {
  const navigate = useNavigate();
  const { isAdmin, user } = useAuth();

  const [leads, setLeads] = useState([]);
  const [apiInfo, setApiInfo] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [userFilter, setUserFilter] = useState('');
  const [showApiBox, setShowApiBox] = useState(false);
  const [apiKeys, setApiKeys] = useState([]);
  const [newKeyName, setNewKeyName] = useState('');
  const [generatedPlainKey, setGeneratedPlainKey] = useState('');
  const [creatingKey, setCreatingKey] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);
  const [testingApi, setTestingApi] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);

  const loadApiKeys = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const res = await apiRequest('/admin/api-keys');
      setApiKeys(res.keys || []);
    } catch {
      // Ignore if not admin
    }
  }, [isAdmin]);

  const loadLeads = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (statusFilter) params.set('status', statusFilter);
      if (isAdmin && userFilter) params.set('user_id', userFilter);

      const res = await apiRequest(`/new-leads${params.toString() ? `?${params.toString()}` : ''}`);
      setLeads(res.leads || []);
      if (res.api_info) setApiInfo(res.api_info);
      if (res.users) setUsers(res.users);
    } catch (err) {
      setError(err.message || 'Failed to load new leads.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, userFilter, isAdmin]);

  useEffect(() => {
    loadLeads();
    loadApiKeys();
  }, [loadLeads, loadApiKeys]);

  const handleGenerateKey = async (e) => {
    e.preventDefault();
    if (!newKeyName.trim()) return;
    setCreatingKey(true);
    setError('');
    try {
      const res = await apiRequest('/admin/api-keys', {
        method: 'POST',
        body: JSON.stringify({ name: newKeyName.trim() }),
      });
      setGeneratedPlainKey(res.plain_key || '');
      setNewKeyName('');
      await loadApiKeys();
    } catch (err) {
      setError(err.message || 'Could not generate API key.');
    } finally {
      setCreatingKey(false);
    }
  };

  const handleToggleKey = async (keyItem) => {
    try {
      await apiRequest(`/admin/api-keys/${keyItem.id}/toggle`, { method: 'PATCH' });
      await loadApiKeys();
    } catch (err) {
      setError(err.message || 'Failed to update API key status.');
    }
  };

  const handleDeleteKey = async (keyItem) => {
    if (!window.confirm(`Revoke and delete API key "${keyItem.name}"?`)) return;
    try {
      await apiRequest(`/admin/api-keys/${keyItem.id}`, { method: 'DELETE' });
      await loadApiKeys();
    } catch (err) {
      setError(err.message || 'Failed to delete API key.');
    }
  };

  const handleStatusChange = async (lead, nextStatus) => {
    try {
      await apiRequest(`/new-leads/${lead.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      setLeads((prev) => prev.map((l) => (l.id === lead.id ? { ...l, status: nextStatus } : l)));
    } catch (err) {
      setError(err.message || 'Could not update status.');
    }
  };

  const handleDelete = async (lead) => {
    if (!window.confirm(`Delete lead from ${lead.name}?`)) return;
    try {
      await apiRequest(`/new-leads/${lead.id}`, { method: 'DELETE' });
      setLeads((prev) => prev.filter((l) => l.id !== lead.id));
    } catch (err) {
      setError(err.message || 'Failed to delete lead.');
    }
  };

  const handleCopyKey = async (text) => {
    await navigator.clipboard?.writeText(text);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 1600);
  };

  const handleSendTestLead = async () => {
    const activeTestKey = generatedPlainKey || apiInfo?.api_key;
    if (!activeTestKey) return;
    setTestingApi(true);
    setError('');
    setNotice('');
    try {
      const res = await fetch(`${API_BASE}/external/new-leads`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          'X-API-Key': activeTestKey,
        },
        body: JSON.stringify({
          user_id: user?.main_panel_user_id || String(user?.id || 'MEM-1001'),
          name: 'Test External Lead',
          mobile: '+91 9876543210',
          email: 'lead@example.com',
          city: 'Jaipur',
          state: 'Rajasthan',
          country: 'India',
          requirement: 'Need CRM + Marketing Automation software setup.',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'API test failed.');
      setNotice('Test lead received via External API and saved successfully!');
      await loadLeads();
    } catch (err) {
      setError(err.message || 'Failed to send test lead.');
    } finally {
      setTestingApi(false);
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
        <span>Lead Generation</span>
        <ChevronRight size={12} />
        <span className="breadcrumb-current">New Leads</span>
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
            <Inbox size={18} />
          </div>
          <div>
            <h1 className="page-title">New Leads ({leads.length})</h1>
            <p style={{ margin: '2px 0 0', fontSize: 12.5, color: 'var(--text-muted)' }}>
              {isAdmin
                ? 'All inbound leads received from external websites (matched by User ID).'
                : 'Inbound leads assigned to your User ID from connected websites.'}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-outline" onClick={loadLeads}>
            <RefreshCw size={14} />
            <span>Refresh</span>
          </button>
          {isAdmin && (
            <button type="button" className="btn btn-primary" onClick={() => setShowApiBox((v) => !v)}>
              <Code2 size={15} />
              <span>{showApiBox ? 'Hide API Details' : 'External API & Key'}</span>
            </button>
          )}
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

      {isAdmin && showApiBox && apiInfo && (
        <div className="surface-card" style={{ padding: 18, marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
            <div>
              <h2 style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>External Website Lead Capture API</h2>
              <p style={{ margin: '2px 0 0', fontSize: 12.5, color: 'var(--text-muted)' }}>
                Send a <code>POST</code> request from any external website with the <code>X-API-Key</code> header to save leads directly here.
              </p>
            </div>
            <button type="button" className="btn btn-primary" onClick={handleSendTestLead} disabled={testingApi}>
              <Send size={14} />
              <span>{testingApi ? 'Sending Test...' : 'Send Test Lead'}</span>
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Endpoint URL (POST)</div>
              <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
                <input type="text" className="form-input" readOnly value={apiInfo.endpoint} placeholder="Endpoint URL" />
                <button type="button" className="btn btn-outline" onClick={() => handleCopyKey(apiInfo.endpoint)}>
                  <Copy size={14} />
                </button>
              </div>

              <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Generate New API Key (Root Admin Only)</div>
              <form onSubmit={handleGenerateKey} style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Website label e.g. Main Company Site"
                  value={newKeyName}
                  onChange={(e) => setNewKeyName(e.target.value)}
                  required
                />
                <button type="submit" className="btn btn-primary" disabled={creatingKey} style={{ flexShrink: 0 }}>
                  <Plus size={14} />
                  <span>{creatingKey ? 'Generating...' : 'Generate Key'}</span>
                </button>
              </form>

              {generatedPlainKey && (
                <div style={{ padding: 10, borderRadius: 8, background: '#ecfdf5', border: '1px solid #86efac', marginBottom: 8 }}>
                  <div style={{ fontSize: 11.5, fontWeight: 600, color: '#166534', marginBottom: 4 }}>
                    New Key Generated — Copy now (shown once):
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <input type="text" className="form-input" readOnly value={generatedPlainKey} placeholder="Generated API Key" />
                    <button type="button" className="btn btn-outline" onClick={() => handleCopyKey(generatedPlainKey)}>
                      {copiedKey ? <Check size={14} color="var(--success)" /> : <Copy size={14} />}
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div>
              <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Sample JSON Body (<code>X-API-Key</code> header)</div>
              <pre
                style={{
                  margin: 0,
                  padding: '10px 12px',
                  borderRadius: 8,
                  background: '#0f172a',
                  color: '#e2e8f0',
                  fontSize: 11.5,
                  overflowX: 'auto',
                }}
              >
                {sampleJson}
              </pre>
            </div>
          </div>

          <div style={{ marginTop: 14, borderTop: '1px solid var(--border-color)', paddingTop: 12 }}>
            <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
              <KeyRound size={14} />
              <span>Issued API Keys ({apiKeys.length})</span>
            </div>
            {apiKeys.length === 0 ? (
              <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                No custom API keys generated yet. Generate one above to share with another website.
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Website / Label</th>
                      <th>Key Preview</th>
                      <th>Status</th>
                      <th>Requests</th>
                      <th>Last Used</th>
                      <th style={{ textAlign: 'right' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {apiKeys.map((k) => (
                      <tr key={k.id}>
                        <td style={{ fontWeight: 600 }}>{k.name}</td>
                        <td><code>{k.key_preview}</code></td>
                        <td>
                          <button
                            type="button"
                            className={`status-pill ${k.is_active ? 'status-completed' : 'status-blocked'}`}
                            style={{ border: 'none', cursor: 'pointer', fontSize: 11.5 }}
                            onClick={() => handleToggleKey(k)}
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
                            onClick={() => handleDeleteKey(k)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="surface-card">
        <div style={{ display: 'flex', gap: 10, padding: '14px 18px', borderBottom: '1px solid var(--border-color)', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: 12, color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="form-input"
              placeholder="Search name, mobile, email, city, requirement..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: 32, width: 280, height: 38 }}
            />
          </div>

          <select
            className="form-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ width: 170, height: 38 }}
          >
            <option value="" disabled>Filter by status</option>
            {STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>

          {isAdmin && (
            <select
              className="form-select"
              value={userFilter}
              onChange={(e) => setUserFilter(e.target.value)}
              style={{ width: 210, height: 38 }}
            >
              <option value="" disabled>Filter by user</option>
              {users.map((u) => (
                <option key={u.id} value={u.main_panel_user_id || u.id}>
                  {u.name} ({u.main_panel_user_id || `#${u.id}`})
                </option>
              ))}
            </select>
          )}

          {(statusFilter || userFilter || search) && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setSearch('');
                setStatusFilter('');
                setUserFilter('');
              }}
            >
              Clear Filters
            </button>
          )}
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>User ID</th>
                <th>Name</th>
                <th>Mobile</th>
                <th>Email</th>
                <th>City</th>
                <th>State</th>
                <th>Country</th>
                <th>Requirement</th>
                <th>Status</th>
                <th>Received</th>
                <th style={{ textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={12} style={{ textAlign: 'center', padding: 28, color: 'var(--text-muted)' }}>
                    Loading new leads...
                  </td>
                </tr>
              ) : leads.length === 0 ? (
                <tr>
                  <td colSpan={12} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                    No inbound leads found yet.
                  </td>
                </tr>
              ) : (
                leads.map((lead, idx) => (
                  <tr key={lead.id}>
                    <td>{idx + 1}</td>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: 12.5 }}>{lead.external_user_id}</div>
                      {lead.matched_user && (
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{lead.matched_user.name}</div>
                      )}
                    </td>
                    <td style={{ fontWeight: 600 }}>{lead.name}</td>
                    <td>{lead.mobile}</td>
                    <td>{lead.email || '—'}</td>
                    <td>{lead.city || '—'}</td>
                    <td>{lead.state || '—'}</td>
                    <td>{lead.country || '—'}</td>
                    <td style={{ maxWidth: 220 }}>
                      <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {lead.requirement || '—'}
                      </div>
                    </td>
                    <td>
                      <select
                        className={`status-pill ${statusBadgeClass(lead.status)}`}
                        value={lead.status}
                        onChange={(e) => handleStatusChange(lead, e.target.value)}
                        style={{ border: 'none', cursor: 'pointer', fontSize: 11.5, padding: '4px 8px' }}
                      >
                        <option value="" disabled>Select status</option>
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      {lead.created_at ? new Date(lead.created_at).toLocaleDateString() : '—'}
                    </td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button
                        type="button"
                        className="icon-btn"
                        title="View Details"
                        onClick={() => setSelectedLead(lead)}
                      >
                        <Eye size={14} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        title="Delete Lead"
                        style={{ color: '#dc2626' }}
                        onClick={() => handleDelete(lead)}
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

      {selectedLead && (
        <div className="modal-backdrop" onClick={() => setSelectedLead(null)}>
          <div className="modal-card" style={{ maxWidth: 520 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ margin: 0, fontSize: 16 }}>Lead Details — {selectedLead.name}</h3>
              <button type="button" className="icon-btn" onClick={() => setSelectedLead(null)}>
                <X size={16} />
              </button>
            </div>
            <div className="modal-body" style={{ display: 'grid', gap: 10, fontSize: 13 }}>
              <div><strong>User ID:</strong> {selectedLead.external_user_id} {selectedLead.matched_user ? `(${selectedLead.matched_user.name})` : ''}</div>
              <div><strong>Mobile:</strong> {selectedLead.mobile}</div>
              <div><strong>Email:</strong> {selectedLead.email || '—'}</div>
              <div><strong>Location:</strong> {[selectedLead.city, selectedLead.state, selectedLead.country].filter(Boolean).join(', ') || '—'}</div>
              <div><strong>Status:</strong> {selectedLead.status}</div>
              <div>
                <strong>Requirement:</strong>
                <div style={{ marginTop: 6, padding: 10, borderRadius: 8, background: '#f8fafc', border: '1px solid var(--border-color)', whiteSpace: 'pre-wrap' }}>
                  {selectedLead.requirement || 'No requirement text provided.'}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-primary" onClick={() => setSelectedLead(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
