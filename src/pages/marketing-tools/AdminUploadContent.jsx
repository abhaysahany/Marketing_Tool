import { useCallback, useEffect, useState } from 'react';
import { ChevronRight, FileText, Film, Home, Image as ImageIcon, Trash2, Upload } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../../components/layout/AppLayout';
import { useAuth } from '../../context/AuthContext';
import { apiRequest, getStoredToken } from '../../services/api';
import '../StrategyManagement.css';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';
const MAX_VIDEO_SIZE_BYTES = 50 * 1024 * 1024;

function formatMb(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function AdminUploadContent() {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();

  const [uploadType, setUploadType] = useState('image'); // text | image | video
  const [categories, setCategories] = useState([]);
  const [rows, setRows] = useState([]);

  const [categoryId, setCategoryId] = useState('');
  const [subcategoryId, setSubcategoryId] = useState('');
  const [title, setTitle] = useState('');
  const [textBody, setTextBody] = useState('');
  const [defaultCaption, setDefaultCaption] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [videoFile, setVideoFile] = useState(null);
  const [videoUrl, setVideoUrl] = useState('');

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    try {
      const [catRes, listRes] = await Promise.all([
        apiRequest('/mt/categories'),
        apiRequest(isAdmin ? '/mt/contents' : '/mt/my-submissions'),
      ]);
      setCategories(catRes.categories || []);
      setRows(isAdmin ? listRes.contents || [] : listRes.submissions || []);
    } catch (err) {
      setError(err.message);
    }
  }, [isAdmin]);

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
      formData.append('content_type', uploadType);
      formData.append('title', title.trim());

      if (uploadType === 'text') {
        formData.append('text_body', textBody);
      } else if (uploadType === 'image') {
        if (!imageFile) throw new Error('Please choose an image file.');
        formData.append('image', imageFile);
        if (defaultCaption.trim()) formData.append('default_caption', defaultCaption.trim());
      } else if (uploadType === 'video') {
        if (!videoFile && !videoUrl.trim()) {
          throw new Error('Please upload a video file or enter a YouTube URL.');
        }
        if (videoFile) {
          if (videoFile.size > MAX_VIDEO_SIZE_BYTES) {
            throw new Error(`Video size is ${formatMb(videoFile.size)}. Maximum allowed size is 50 MB.`);
          }
          formData.append('video', videoFile);
        }
        if (videoUrl.trim()) formData.append('video_url', videoUrl.trim());
        if (defaultCaption.trim()) formData.append('default_caption', defaultCaption.trim());
      }

      const token = getStoredToken();
      const res = await fetch(`${API_BASE}/mt/contents`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: formData,
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Upload failed.');

      const compressionNote = data.compression?.compressed
        ? ` (Compressed ${formatMb(data.compression.original_size)} → ${formatMb(data.compression.compressed_size)})`
        : '';

      setMessage(
        isAdmin
          ? `"${title}" uploaded and published directly to the library!${compressionNote}`
          : `"${title}" submitted for Admin approval! Once approved, it will appear in the library.${compressionNote}`
      );
      setTitle('');
      setTextBody('');
      setDefaultCaption('');
      setImageFile(null);
      setVideoFile(null);
      setVideoUrl('');
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.title}"?`)) return;
    try {
      await apiRequest(`/mt/contents/${item.id}`, { method: 'DELETE' });
      await loadData();
    } catch (err) {
      setError(err.message);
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
        <span className="breadcrumb-current">Upload Content</span>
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
          <h1 className="page-title">
            Upload Content {isAdmin ? '(Auto-Approved)' : '(Requires Admin Approval)'}
          </h1>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}
      {message && <div className="alert-success">{message}</div>}

      {/* FULL-WIDTH FORM ON TOP */}
      <div className="surface-card" style={{ marginBottom: 20 }}>
        <div className="strategy-tabs-bar">
          <div className="strategy-tabs">
            <button
              type="button"
              className={`strategy-tab-btn ${uploadType === 'image' ? 'active' : ''}`}
              onClick={() => {
                setUploadType('image');
                setMessage('');
              }}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}
            >
              <ImageIcon size={15} />
              <span>Upload Image Content</span>
            </button>
            <button
              type="button"
              className={`strategy-tab-btn ${uploadType === 'text' ? 'active' : ''}`}
              onClick={() => {
                setUploadType('text');
                setMessage('');
              }}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}
            >
              <FileText size={15} />
              <span>Upload Text Content</span>
            </button>
            <button
              type="button"
              className={`strategy-tab-btn ${uploadType === 'video' ? 'active' : ''}`}
              onClick={() => {
                setUploadType('video');
                setMessage('');
              }}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}
            >
              <Film size={15} />
              <span>Upload Video Content</span>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: 22 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Category *</label>
              <select
                className="form-select"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                required
              >
                <option value="" disabled>Select category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Content Title *</label>
              <input
                type="text"
                className="form-input"
                placeholder={
                  uploadType === 'text'
                    ? 'e.g. New Lead Welcome Message'
                    : uploadType === 'image'
                    ? 'e.g. Weekend Mega Sale Banner'
                    : 'e.g. Product Demo Video'
                }
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
          </div>

          {uploadType === 'text' ? (
            <div className="form-group">
              <label className="form-label">Text Content Body *</label>
              <textarea
                className="form-input"
                style={{ height: 120, paddingTop: 10 }}
                placeholder="Write reusable marketing text with placeholders like {{name}}, {{business_name}}, {{phone}}..."
                value={textBody}
                onChange={(e) => setTextBody(e.target.value)}
                required
              />
            </div>
          ) : uploadType === 'image' ? (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Upload Image Template *</label>
                <input
                  type="file"
                  accept="image/*"
                  className="form-input"
                  style={{ paddingTop: 7 }}
                  placeholder="Choose template image file"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Default Caption / Additional Text</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Flat 20% off on all services this weekend"
                  value={defaultCaption}
                  onChange={(e) => setDefaultCaption(e.target.value)}
                />
              </div>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
              <div className="form-group">
                <label className="form-label">YouTube Video URL</label>
                <input
                  type="url"
                  className="form-input"
                  placeholder="e.g. https://www.youtube.com/watch?v=..."
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">OR Upload Video File (MP4/WebM · Max 50 MB)</label>
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime"
                  className="form-input"
                  style={{ paddingTop: 7 }}
                  placeholder="Choose video file"
                  onChange={(e) => {
                    const file = e.target.files?.[0] || null;
                    if (file && file.size > MAX_VIDEO_SIZE_BYTES) {
                      setError(`Selected video is ${formatMb(file.size)}. Maximum allowed size is 50 MB.`);
                      e.target.value = '';
                      setVideoFile(null);
                      return;
                    }
                    setError('');
                    setVideoFile(file);
                  }}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Default Video Caption</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Watch our product demo & offer!"
                  value={defaultCaption}
                  onChange={(e) => setDefaultCaption(e.target.value)}
                />
              </div>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Upload size={15} />
              <span>
                {saving
                  ? uploadType === 'video' && videoFile
                    ? 'Uploading & Compressing...'
                    : 'Uploading...'
                  : isAdmin
                  ? `Publish ${uploadType.toUpperCase()} Content`
                  : `Submit ${uploadType.toUpperCase()} for Approval`}
              </span>
            </button>
          </div>
        </form>
      </div>

      {/* FULL-WIDTH TABLE BELOW */}
      <div className="surface-card" style={{ overflow: 'hidden' }}>
        <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-color)', fontWeight: 600 }}>
          {isAdmin ? `Uploaded Master Content (${rows.length})` : `My Uploaded Submissions (${rows.length})`}
        </div>
        <div className="strategy-table-wrap">
          {rows.length === 0 ? (
            <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)' }}>
              No content uploaded yet.
            </div>
          ) : (
            <table className="strategy-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Type</th>
                  <th>Category</th>
                  <th>Status</th>
                  {isAdmin && <th>Action</th>}
                </tr>
              </thead>
              <tbody>
                {rows.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{item.title}</div>
                      {item.rejection_reason && (
                        <div style={{ fontSize: 11.5, color: 'var(--danger)' }}>
                          Reason: {item.rejection_reason}
                        </div>
                      )}
                    </td>
                    <td>
                      <span className={`status-pill ${item.content_type === 'image' ? 'status-planned' : 'status-active'}`}>
                        {item.content_type}
                      </span>
                    </td>
                    <td>{item.category?.name || '—'}</td>
                    <td>
                      <span
                        className={`status-pill ${
                          item.approval_status === 'approved'
                            ? 'status-active'
                            : item.approval_status === 'rejected'
                            ? 'status-blocked'
                            : 'status-medium'
                        }`}
                      >
                        {item.approval_status || 'approved'}
                      </span>
                    </td>
                    {isAdmin && (
                      <td>
                        <button
                          type="button"
                          className="btn btn-ghost"
                          style={{ height: 28, padding: '0 8px', color: 'var(--danger)' }}
                          onClick={() => handleDelete(item)}
                        >
                          <Trash2 size={13} />
                        </button>
                      </td>
                    )}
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
