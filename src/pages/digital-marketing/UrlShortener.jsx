import { useCallback, useEffect, useState } from 'react';
import {
  Check,
  ChevronRight,
  Copy,
  ExternalLink,
  Home,
  Link2,
  MousePointerClick,
  Plus,
  Scissors,
  Trash2,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../../components/layout/AppLayout';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../services/api';
import '../StrategyManagement.css';

export default function UrlShortener() {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();

  const [urls, setUrls] = useState([]);
  const [originalUrl, setOriginalUrl] = useState('');
  const [customCode, setCustomCode] = useState('');
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadUrls = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/short-urls');
      setUrls(res.short_urls || []);
    } catch (err) {
      setError(err.message || 'Failed to load short URLs.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUrls();
  }, [loadUrls]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const res = await apiRequest('/short-urls', {
        method: 'POST',
        body: JSON.stringify({
          original_url: originalUrl.trim(),
          custom_code: customCode.trim() || null,
          title: title.trim() || null,
        }),
      });
      setSuccess(`Short link created: ${res.short_url?.short_link}`);
      setOriginalUrl('');
      setCustomCode('');
      setTitle('');
      await loadUrls();
    } catch (err) {
      setError(err.message || 'Could not shorten URL.');
    } finally {
      setSaving(false);
    }
  };

  const handleCopy = async (item) => {
    await navigator.clipboard?.writeText(item.short_link);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete short link /s/${item.short_code}?`)) return;
    await apiRequest(`/short-urls/${item.id}`, { method: 'DELETE' });
    await loadUrls();
  };

  const totalClicks = urls.reduce((acc, u) => acc + Number(u.clicks || 0), 0);

  return (
    <AppLayout>
      <div className="breadcrumb-trail">
        <button type="button" className="breadcrumb-link" onClick={() => navigate('/dashboard')}>
          <Home size={12} />
          <span>Home</span>
        </button>
        <ChevronRight size={12} />
        <span>Link &amp; QR Tools</span>
        <ChevronRight size={12} />
        <span className="breadcrumb-current">URL Shortener</span>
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
            <Scissors size={18} />
          </div>
          <h1 className="page-title">URL Shortener &amp; Click Tracker</h1>
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <span className="code-pill" style={{ padding: '6px 12px', fontSize: 12.5 }}>
            <MousePointerClick size={14} style={{ marginRight: 6 }} />
            Total Clicks: {totalClicks}
          </span>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}
      {success && <div className="alert-success">{success}</div>}

      {/* Full-width Form on Top */}
      <div className="surface-card" style={{ padding: 20, marginBottom: 20 }}>
        <h2 style={{ margin: '0 0 14px', fontSize: 15, fontWeight: 600 }}>Create Short Link</h2>
        <form onSubmit={handleCreate}>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Long / Destination URL *</label>
              <input
                type="url"
                className="form-input"
                placeholder="Paste your long URL (e.g. https://yoursite.com/offer?utm_source=whatsapp)"
                value={originalUrl}
                onChange={(e) => setOriginalUrl(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Custom Slug (Optional)</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. diwali-sale (auto if blank)"
                value={customCode}
                onChange={(e) => setCustomCode(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Link Title (Optional)</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Weekend Offer Link"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Plus size={15} />
              <span>{saving ? 'Creating...' : 'Shorten URL'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Full-width Table Below */}
      <div className="surface-card" style={{ overflow: 'hidden' }}>
        <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-color)', fontWeight: 600 }}>
          Saved Short Links ({urls.length})
        </div>
        <div className="strategy-table-wrap">
          {loading ? (
            <div style={{ padding: 36, textAlign: 'center', color: 'var(--text-muted)' }}>Loading short links...</div>
          ) : urls.length === 0 ? (
            <div style={{ padding: 36, textAlign: 'center', color: 'var(--text-muted)' }}>
              No short links created yet. Paste any long URL above to shorten it!
            </div>
          ) : (
            <table className="strategy-table">
              <thead>
                <tr>
                  <th>Title / Short Link</th>
                  <th>Original URL</th>
                  <th>Clicks</th>
                  {isAdmin && <th>Owner</th>}
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {urls.map((item) => (
                  <tr key={item.id}>
                    <td>
                      {item.title && <div style={{ fontWeight: 600, marginBottom: 3 }}>{item.title}</div>}
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <Link2 size={13} color="var(--primary)" />
                        <a href={item.short_link} target="_blank" rel="noreferrer" style={{ fontWeight: 600, fontSize: 13 }}>
                          {item.short_link}
                        </a>
                      </div>
                    </td>
                    <td style={{ maxWidth: 320, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-muted)', fontSize: 12.5 }}>
                      {item.original_url}
                    </td>
                    <td>
                      <span className="code-pill">{item.clicks}</span>
                    </td>
                    {isAdmin && <td>{item.user?.name || '—'}</td>}
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button type="button" className="btn btn-outline" style={{ height: 28, padding: '0 10px', fontSize: 12 }} onClick={() => handleCopy(item)}>
                          {copiedId === item.id ? <Check size={13} color="var(--success)" /> : <Copy size={13} />}
                          <span>{copiedId === item.id ? 'Copied' : 'Copy'}</span>
                        </button>
                        <a href={item.short_link} target="_blank" rel="noreferrer" className="btn btn-ghost" style={{ height: 28, padding: '0 8px' }} title="Test Redirect">
                          <ExternalLink size={13} />
                        </a>
                        <button type="button" className="btn btn-ghost" style={{ height: 28, padding: '0 8px', color: 'var(--danger)' }} onClick={() => handleDelete(item)}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
