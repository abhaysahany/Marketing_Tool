import { useCallback, useEffect, useState } from 'react';
import { ChevronRight, Folders, Home, Plus, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../../components/layout/AppLayout';
import { apiRequest } from '../../services/api';
import '../StrategyManagement.css';

export default function ContactLists() {
  const navigate = useNavigate();
  const [lists, setLists] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadLists = useCallback(async () => {
    try {
      const res = await apiRequest('/contacts/lists');
      setLists(res.lists || []);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    loadLists();
  }, [loadLists]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    setError('');
    try {
      await apiRequest('/contacts/lists', {
        method: 'POST',
        body: JSON.stringify({ name: name.trim(), description: description.trim() || null }),
      });
      setName('');
      setDescription('');
      await loadLists();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (list) => {
    if (!window.confirm(`Delete list "${list.name}"?`)) return;
    await apiRequest(`/contacts/lists/${list.id}`, { method: 'DELETE' });
    await loadLists();
  };

  return (
    <AppLayout>
      <div className="breadcrumb-trail">
        <button type="button" className="breadcrumb-link" onClick={() => navigate('/dashboard')}>
          <Home size={12} />
          <span>Home</span>
        </button>
        <ChevronRight size={12} />
        <span>Contacts</span>
        <ChevronRight size={12} />
        <span className="breadcrumb-current">Contact Lists</span>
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
          <h1 className="page-title">Contact Lists</h1>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: '360px 1fr', gap: 18, alignItems: 'start' }}>
        <div className="surface-card" style={{ padding: 20 }}>
          <h2 style={{ margin: '0 0 14px', fontSize: 15, fontWeight: 600 }}>Create Contact List</h2>
          <form onSubmit={handleCreate}>
            <div className="form-group">
              <label className="form-label">List Name *</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. VIP Customers, Festival Buyers"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <input
                type="text"
                className="form-input"
                placeholder="Optional description of this audience"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={saving}>
              <Plus size={15} />
              <span>{saving ? 'Creating...' : 'Create List'}</span>
            </button>
          </form>
        </div>

        <div className="surface-card" style={{ overflow: 'hidden' }}>
          <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-color)', fontWeight: 600 }}>
            Saved Contact Lists ({lists.length})
          </div>
          {lists.length === 0 ? (
            <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)' }}>
              No lists created yet.
            </div>
          ) : (
            <table className="strategy-table">
              <thead>
                <tr>
                  <th>List Name</th>
                  <th>Description</th>
                  <th>Contacts</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {lists.map((l) => (
                  <tr key={l.id}>
                    <td style={{ fontWeight: 600 }}>{l.name}</td>
                    <td>{l.description || '—'}</td>
                    <td><span className="code-pill">{l.contacts_count ?? 0}</span></td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        style={{ height: 28, padding: '0 8px', color: 'var(--danger)' }}
                        onClick={() => handleDelete(l)}
                      >
                        <Trash2 size={13} />
                      </button>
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
