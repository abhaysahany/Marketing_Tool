import { useCallback, useEffect, useState } from 'react';
import { ChevronRight, Folders, Home, Plus, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../../components/layout/AppLayout';
import { apiRequest } from '../../services/api';

export default function AdminSubcategories() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState('');
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    try {
      const res = await apiRequest('/mt/categories');
      setCategories(res.categories || []);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const allSubcategories = categories.flatMap((c) =>
    (c.subcategories || []).map((sc) => ({ ...sc, category_name: c.name }))
  );

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!categoryId || !name.trim()) return;
    setSaving(true);
    setError('');
    try {
      await apiRequest('/mt/subcategories', {
        method: 'POST',
        body: JSON.stringify({ category_id: categoryId, name: name.trim() }),
      });
      setName('');
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (sc) => {
    if (!window.confirm(`Delete subcategory "${sc.name}"?`)) return;
    try {
      await apiRequest(`/mt/subcategories/${sc.id}`, { method: 'DELETE' });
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
        <span className="breadcrumb-current">Subcategory</span>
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
            <Folders size={18} />
          </div>
          <h1 className="page-title">Marketing Tools — Subcategories</h1>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: '360px 1fr', gap: 18, alignItems: 'start' }}>
        <div className="surface-card" style={{ padding: 20 }}>
          <h2 style={{ margin: '0 0 14px', fontSize: 15, fontWeight: 600 }}>Create Subcategory</h2>
          <form onSubmit={handleAdd}>
            <div className="form-group">
              <label className="form-label">Parent Category *</label>
              <select
                className="form-select"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                required
              >
                <option value="" disabled>
                  Select parent category
                </option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Subcategory Name *</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Weekend Discounts, Good Morning"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={saving}>
              <Plus size={15} />
              <span>{saving ? 'Saving...' : 'Create Subcategory'}</span>
            </button>
          </form>
        </div>

        <div className="surface-card" style={{ overflow: 'hidden' }}>
          <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-color)', fontWeight: 600 }}>
            Existing Subcategories ({allSubcategories.length})
          </div>
          <table className="strategy-table">
            <thead>
              <tr>
                <th>Parent Category</th>
                <th>Subcategory Name</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {allSubcategories.map((sc) => (
                <tr key={sc.id}>
                  <td>{sc.category_name}</td>
                  <td style={{ fontWeight: 600 }}>{sc.name}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      style={{ height: 28, padding: '0 8px', color: 'var(--danger)' }}
                      onClick={() => handleDelete(sc)}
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
