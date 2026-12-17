import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Eye,
  FileText,
  Film,
  Home,
  Image as ImageIcon,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../../components/layout/AppLayout';
import { apiRequest } from '../../services/api';
import '../StrategyManagement.css';

function toYoutubeEmbed(url) {
  if (!url) return null;
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
  return match ? `https://www.youtube.com/embed/${match[1]}` : null;
}

export default function AdminApprovals() {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState('pending');
  const [typeFilter, setTypeFilter] = useState(''); // '' | 'image' | 'text' | 'video'
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [previewItem, setPreviewItem] = useState(null);

  const loadApprovals = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.set('status', statusFilter);
      if (typeFilter) params.set('content_type', typeFilter);
      const qs = params.toString();
      const res = await apiRequest(`/mt/approvals${qs ? `?${qs}` : ''}`);
      setItems(res.approvals || []);
    } catch (err) {
      setError(err.message || 'Failed to load submissions.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, typeFilter]);

  useEffect(() => {
    loadApprovals();
  }, [loadApprovals]);

  const handleApprove = async (item) => {
    await apiRequest(`/mt/approvals/${item.id}/approve`, { method: 'POST' });
    setPreviewItem(null);
    await loadApprovals();
  };

  const handleReject = async (item) => {
    const reason = window.prompt('Optional rejection reason:', 'Does not meet quality guidelines');
    if (reason === null) return;
    await apiRequest(`/mt/approvals/${item.id}/reject`, {
      method: 'POST',
      body: JSON.stringify({ rejection_reason: reason }),
    });
    setPreviewItem(null);
    await loadApprovals();
  };

  const renderMediaPreview = (item, isFullView = false) => {
    if (item.content_type === 'image') {
      return (
        <div
          style={{
            backgroundColor: '#f8fafc',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderBottom: isFullView ? 'none' : '1px solid var(--border-color)',
            height: isFullView ? 'auto' : 210,
            maxHeight: isFullView ? '65vh' : 210,
            overflow: 'hidden',
          }}
        >
          <img
            src={item.image_path}
            alt={item.title}
            style={{
              maxWidth: '100%',
              maxHeight: isFullView ? '65vh' : 210,
              objectFit: 'contain',
              display: 'block',
            }}
          />
        </div>
      );
    }

    if (item.content_type === 'video') {
      const ytEmbed = toYoutubeEmbed(item.image_path);
      if (ytEmbed) {
        return (
          <iframe
            src={ytEmbed}
            title={item.title}
            style={{
              width: '100%',
              aspectRatio: '16 / 9',
              maxHeight: isFullView ? '65vh' : 210,
              border: 'none',
              display: 'block',
              background: '#000',
            }}
            allowFullScreen
          />
        );
      }
      return (
        <video
          src={item.image_path}
          controls
          style={{
            width: '100%',
            aspectRatio: '16 / 9',
            maxHeight: isFullView ? '65vh' : 210,
            background: '#000',
            display: 'block',
          }}
        />
      );
    }

    return null;
  };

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
        <span className="breadcrumb-current">Template Approvals</span>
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
            <ShieldCheck size={18} />
          </div>
          <h1 className="page-title">User Content &amp; Template Approvals</h1>
        </div>

        <select
          className="form-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{ width: 195, height: 36 }}
        >
          <option value="pending">Pending Approval</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="">All Statuses</option>
        </select>
      </div>

      {error && <div className="alert-error">{error}</div>}

      <div className="surface-card">
        {/* Content Type Tabs: All | Image | Text | Video */}
        <div className="strategy-tabs-bar">
          <div className="strategy-tabs">
            {[
              { key: '', label: 'All Content', icon: ShieldCheck },
              { key: 'image', label: 'Image Content', icon: ImageIcon },
              { key: 'text', label: 'Text Content', icon: FileText },
              { key: 'video', label: 'Video Content', icon: Film },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.key || 'all'}
                  type="button"
                  className={`strategy-tab-btn ${typeFilter === t.key ? 'active' : ''}`}
                  onClick={() => setTypeFilter(t.key)}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  <Icon size={14} />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ padding: 18 }}>
          {loading ? (
            <div style={{ padding: 36, textAlign: 'center', color: 'var(--text-muted)' }}>
              Loading submissions...
            </div>
          ) : items.length === 0 ? (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
              No {statusFilter || ''} {typeFilter || ''} submissions found.
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
              {items.map((item) => (
                <div
                  key={item.id}
                  className="surface-card"
                  style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
                >
                  <div>
                    {renderMediaPreview(item, false)}
                    <div style={{ padding: 14 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                        <span className="code-pill" style={{ textTransform: 'uppercase' }}>{item.content_type}</span>
                        <span
                          className={`status-pill ${
                            item.approval_status === 'approved'
                              ? 'status-active'
                              : item.approval_status === 'rejected'
                              ? 'status-blocked'
                              : 'status-medium'
                          }`}
                        >
                          {item.approval_status}
                        </span>
                      </div>
                      <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>{item.title}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
                        By <strong>{item.submitter?.name || 'User'}</strong> · {item.category?.name}
                      </div>
                      {item.content_type === 'text' && (
                        <p
                          style={{
                            margin: 0,
                            fontSize: 12.5,
                            color: 'var(--text-secondary)',
                            background: 'var(--bg-canvas)',
                            padding: 10,
                            borderRadius: 6,
                            whiteSpace: 'pre-wrap',
                            display: '-webkit-box',
                            WebkitLineClamp: 3,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                          }}
                        >
                          {item.text_body}
                        </p>
                      )}
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      gap: 6,
                      padding: '10px 14px',
                      borderTop: '1px solid var(--border-color)',
                      background: '#fafbfe',
                      flexWrap: 'wrap',
                    }}
                  >
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ height: 32, padding: '0 10px', fontSize: 12 }}
                      onClick={() => setPreviewItem(item)}
                    >
                      <Eye size={13} />
                      <span>Full View</span>
                    </button>

                    {item.approval_status !== 'approved' && (
                      <button
                        type="button"
                        className="btn btn-primary"
                        style={{ flex: 1, height: 32, fontSize: 12, backgroundColor: '#16a34a' }}
                        onClick={() => handleApprove(item)}
                      >
                        <CheckCircle2 size={14} />
                        <span>Approve</span>
                      </button>
                    )}

                    {item.approval_status !== 'rejected' && item.approval_status !== 'approved' && (
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ height: 32, padding: '0 10px', fontSize: 12, color: 'var(--danger)', borderColor: 'var(--danger)' }}
                        onClick={() => handleReject(item)}
                      >
                        <XCircle size={14} />
                        <span>Reject</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* FULL VIEW MODAL */}
      {previewItem && (
        <div className="modal-backdrop">
          <div className="modal-card" style={{ maxWidth: 820 }}>
            <div className="modal-header">
              <div>
                <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>{previewItem.title}</h2>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                  Submitted by <strong>{previewItem.submitter?.name || 'User'}</strong> · {previewItem.category?.name}
                  {previewItem.subcategory ? ` → ${previewItem.subcategory.name}` : ''}
                </div>
              </div>
              <button type="button" className="header-icon-btn" onClick={() => setPreviewItem(null)}>
                <X size={16} />
              </button>
            </div>

            <div className="modal-body">
              {renderMediaPreview(previewItem, true)}

              {previewItem.content_type === 'text' && (
                <div
                  style={{
                    background: 'var(--bg-canvas)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 8,
                    padding: 18,
                    whiteSpace: 'pre-wrap',
                    fontSize: 14,
                    lineHeight: 1.65,
                  }}
                >
                  {previewItem.text_body}
                </div>
              )}

              {previewItem.default_caption && (
                <div style={{ marginTop: 14, padding: '10px 14px', background: 'var(--bg-canvas)', borderRadius: 6, fontSize: 13 }}>
                  <strong>Caption:</strong> {previewItem.default_caption}
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button type="button" className="btn btn-ghost" onClick={() => setPreviewItem(null)}>
                Close
              </button>
              {previewItem.approval_status !== 'rejected' && previewItem.approval_status !== 'approved' && (
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ color: 'var(--danger)', borderColor: 'var(--danger)' }}
                  onClick={() => handleReject(previewItem)}
                >
                  <XCircle size={14} />
                  <span>Reject</span>
                </button>
              )}
              {previewItem.approval_status !== 'approved' && (
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ backgroundColor: '#16a34a' }}
                  onClick={() => handleApprove(previewItem)}
                >
                  <CheckCircle2 size={14} />
                  <span>Approve &amp; Publish</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
