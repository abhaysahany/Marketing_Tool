import { useCallback, useEffect, useState } from 'react';
import { ChevronRight, FileText, Film, Home, Image as ImageIcon, Send, Upload } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../../components/layout/AppLayout';
import { apiRequest, getStoredToken } from '../../services/api';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

export default function SubmitContent() {
  const navigate = useNavigate();
  const [submitType, setSubmitType] = useState('image'); // image | text | video
  const [categories, setCategories] = useState([]);
  const [submissions, setSubmissions] = useState([]);

  const [categoryId, setCategoryId] = useState('');
  const [subcategoryId, setSubcategoryId] = useState('');
  const [title, setTitle] = useState('');
  const [textBody, setTextBody] = useState('');
  const [defaultCaption, setDefaultCaption] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [videoUrl, setVideoUrl] = useState('');

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    try {
      const [catRes, subRes] = await Promise.all([
        apiRequest('/mt/categories'),
        apiRequest('/mt/my-submissions'),
      ]);
      setCategories(catRes.categories || []);
      setSubmissions(subRes.submissions || []);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const subcategories =
    categories.find((c) => String(c.id) === String(categoryId))?.subcategories || [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');
    try {
      const formData = new FormData();
      formData.append('category_id', categoryId);
      if (subcategoryId) formData.append('subcategory_id', subcategoryId);
      formData.append('content_type', submitType);
      formData.append('title', title.trim());

      if (submitType === 'text') {
        formData.append('text_body', textBody);
      } else if (submitType === 'image') {
        if (!imageFile) throw new Error('Please choose an image file.');
        formData.append('image', imageFile);
        if (defaultCaption.trim()) formData.append('default_caption', defaultCaption.trim());
      } else if (submitType === 'video') {
        formData.append('video_url', videoUrl.trim());
        if (defaultCaption.trim()) formData.append('default_caption', defaultCaption.trim());
      }

      const token = getStoredToken();
      const res = await fetch(`${API_BASE}/mt/submissions`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: formData,
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Submission failed.');

      const statusText =
        data.submission?.approval_status === 'approved'
          ? 'Published directly to the library!'
          : 'Submitted for Admin approval! Once approved, it will appear in the shared library.';

      setMessage(statusText);
      setTitle('');
      setTextBody('');
      setDefaultCaption('');
      setImageFile(null);
      setVideoUrl('');
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppLayout>
      <div className="breadcrumb-trail">
        <button type="button" className="breadcrumb-link" onClick={() => navigate('/dashboard')}>
          <Home size={12} />
          <span>Home</span>
        </button>
        <ChevronRight size={12} />
        <span>Marketing Tools</span>
        <ChevronRight size={12} />
        <span className="breadcrumb-current">Submit Template</span>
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
            <Upload size={18} />
          </div>
          <h1 className="page-title">Submit Template (For Admin Approval)</h1>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}
      {message && <div className="alert-success">{message}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 1fr', gap: 18, alignItems: 'start' }}>
        <div className="surface-card">
          <div className="strategy-tabs-bar">
            <div className="strategy-tabs">
              <button
                type="button"
                className={`strategy-tab-btn ${submitType === 'image' ? 'active' : ''}`}
                onClick={() => setSubmitType('image')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                <ImageIcon size={15} />
                <span>Image Template</span>
              </button>
              <button
                type="button"
                className={`strategy-tab-btn ${submitType === 'text' ? 'active' : ''}`}
                onClick={() => setSubmitType('text')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                <FileText size={15} />
                <span>Text Content</span>
              </button>
              <button
                type="button"
                className={`strategy-tab-btn ${submitType === 'video' ? 'active' : ''}`}
                onClick={() => setSubmitType('video')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                <Film size={15} />
                <span>YouTube Video</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} style={{ padding: 20 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Category *</label>
                <select
                  className="form-select"
                  value={categoryId}
                  onChange={(e) => {
                    setCategoryId(e.target.value);
                    setSubcategoryId('');
                  }}
                  required
                >
                  <option value="" disabled>Select category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Subcategory</label>
                <select
                  className="form-select"
                  value={subcategoryId}
                  onChange={(e) => setSubcategoryId(e.target.value)}
                >
                  <option value="">Select subcategory (optional)</option>
                  {subcategories.map((sc) => (
                    <option key={sc.id} value={sc.id}>{sc.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Title *</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Festive Offer Poster or Product Demo"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            {submitType === 'text' && (
              <div className="form-group">
                <label className="form-label">Text Content *</label>
                <textarea
                  className="form-input"
                  style={{ height: 130, paddingTop: 10 }}
                  placeholder="Write reusable text with placeholders like {{name}}, {{business_name}}..."
                  value={textBody}
                  onChange={(e) => setTextBody(e.target.value)}
                  required
                />
              </div>
            )}

            {submitType === 'image' && (
              <>
                <div className="form-group">
                  <label className="form-label">Upload Image Template *</label>
                  <input
                    type="file"
                    accept="image/*"
                    className="form-input"
                    style={{ paddingTop: 7 }}
                    placeholder="Choose template image"
                    onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Default Caption</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Flat 20% off this weekend"
                    value={defaultCaption}
                    onChange={(e) => setDefaultCaption(e.target.value)}
                  />
                </div>
              </>
            )}

            {submitType === 'video' && (
              <>
                <div className="form-group">
                  <label className="form-label">YouTube Video URL *</label>
                  <input
                    type="url"
                    className="form-input"
                    placeholder="e.g. https://www.youtube.com/watch?v=..."
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Video Description / Caption</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Short description about this video"
                    value={defaultCaption}
                    onChange={(e) => setDefaultCaption(e.target.value)}
                  />
                </div>
              </>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                <Send size={14} />
                <span>{saving ? 'Submitting...' : 'Submit for Approval'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* My Submissions Status */}
        <div className="surface-card" style={{ overflow: 'hidden' }}>
          <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-color)', fontWeight: 600 }}>
            My Submissions ({submissions.length})
          </div>
          {submissions.length === 0 ? (
            <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
              You haven&apos;t submitted any templates yet.
            </div>
          ) : (
            <table className="strategy-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Type</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{s.title}</div>
                      {s.rejection_reason && (
                        <div style={{ fontSize: 11.5, color: 'var(--danger)' }}>
                          Reason: {s.rejection_reason}
                        </div>
                      )}
                    </td>
                    <td style={{ textTransform: 'capitalize' }}>{s.content_type}</td>
                    <td>
                      <span
                        className={`status-pill ${
                          s.approval_status === 'approved'
                            ? 'status-active'
                            : s.approval_status === 'rejected'
                            ? 'status-blocked'
                            : 'status-medium'
                        }`}
                      >
                        {s.approval_status}
                      </span>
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
