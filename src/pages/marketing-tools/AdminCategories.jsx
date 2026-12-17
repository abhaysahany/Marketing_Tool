import { useCallback, useEffect, useState } from 'react';
import { ChevronRight, FolderPlus, Home, Plus, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../../components/layout/AppLayout';
import { apiRequest } from '../../services/api';

export default function AdminCategories() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [contentType, setContentType] = useState('');
  const [status, setStatus] = useState('Active');
  const [categories, setCategories] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadCategories = useCallback(async () => {
    try {
      const res = await apiRequest('/mt/categories');
      setCategories(res.categories || []);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!name.trim() || !contentType) return;
    setSaving(true);
    setError('');
    try {
      await apiRequest('/mt/categories', {
        method: 'POST',
        body: JSON.stringify({ name: name.trim(), content_type: contentType, status }),
      });
      setName('');
      setContentType('');
      await loadCategories();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    try {
      await apiRequest(`/mt/categories/${cat.id}`, { method: 'DELETE' });
      await loadCategories();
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
        <span className="breadcrumb-current">Category</span>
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
            <FolderPlus size={18} />
          </div>
          <h1 className="page-title">Marketing Tools — Categories</h1>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: '360px 1fr', gap: 18, alignItems: 'start' }}>
        <div className="surface-card" style={{ padding: 20 }}>
          <h2 style={{ margin: '0 0 14px', fontSize: 15, fontWeight: 600 }}>Create Category</h2>
          <form onSubmit={handleAdd}>
            <div className="form-group">
              <label className="form-label">Category Name *</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Festivals, Offers, Greetings"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Content Type *</label>
              <select
                className="form-select"
                value={contentType}
                onChange={(e) => setContentType(e.target.value)}
                required
              >
                <option value="" disabled>
                  Select content type
                </option>
                <option value="both">All Types (Text, Image &amp; Video)</option>
                <option value="image">Image Only</option>
                <option value="text">Text Only</option>
                <option value="video">Video Only</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Status</label>
              <select
                className="form-select"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                required
              >
                <option value="" disabled>
                  Select status
                </option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={saving}>
              <Plus size={15} />
              <span>{saving ? 'Saving...' : 'Create Category'}</span>
            </button>
          </form>
        </div>

        <div className="surface-card" style={{ overflow: 'hidden' }}>
          <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-color)', fontWeight: 600 }}>
            Existing Categories ({categories.length})
          </div>
          <table className="strategy-table">
            <thead>
              <tr>
                <th>Category Name</th>
                <th>Content Type</th>
                <th>Subcategories</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((c) => (
                <tr key={c.id}>
                  <td style={{ fontWeight: 600 }}>{c.name}</td>
                  <td style={{ textTransform: 'capitalize' }}>{c.content_type}</td>
                  <td>{c.subcategories?.length ?? 0}</td>
                  <td>
                    <span className="status-pill status-active">{c.status}</span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      style={{ height: 28, padding: '0 8px', color: 'var(--danger)' }}
                      onClick={() => handleDelete(c)}
                    >
                      <Trash2 size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppLayout>
  );
}
