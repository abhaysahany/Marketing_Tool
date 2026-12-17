import { useCallback, useEffect, useState } from 'react';
import { CalendarRange, ChevronRight, Edit2, Home, Plus, Trash2, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';
import './StrategyManagement.css';

export default function MarketingPlanner() {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();

  const [planners, setPlanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);

  const loadPlanners = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/planners');
      setPlanners(res.planners || []);
    } catch (err) {
      setError(err.message || 'Failed to load planners.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPlanners();
  }, [loadPlanners]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: '',
      aim: '',
      plan_type: '',
      budget: '',
      start_date: '',
      end_date: '',
      primary_goal: '',
      status: 'Active',
    });
    setModalOpen(true);
  };

  const openEdit = (planner) => {
    setEditing(planner);
    setForm({
      ...planner,
      budget: planner.budget ?? '',
      start_date: planner.start_date || '',
      end_date: planner.end_date || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...form,
        budget: form.budget === '' ? 0 : Number(form.budget),
        start_date: form.start_date || null,
        end_date: form.end_date || null,
      };
      if (editing) {
        await apiRequest(`/planners/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest('/planners', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      setModalOpen(false);
      await loadPlanners();
    } catch (err) {
      setError(err.message || 'Could not save planner.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (planner) => {
    if (!window.confirm(`Delete plan "${planner.name}"?`)) return;
    await apiRequest(`/planners/${planner.id}`, { method: 'DELETE' });
    await loadPlanners();
  };

  const totalBudget = planners.reduce((acc, p) => acc + Number(p.budget || 0), 0);
  const activeCount = planners.filter((p) => p.status === 'Active').length;

  return (
    <AppLayout>
      <div className="breadcrumb-trail">
        <button type="button" className="breadcrumb-link" onClick={() => navigate('/dashboard')}>
          <Home size={12} />
          <span>Home</span>
        </button>
        <ChevronRight size={12} />
        <span>Campaigns &amp; Growth</span>
        <ChevronRight size={12} />
        <span className="breadcrumb-current">Marketing Planner</span>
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
            <CalendarRange size={18} />
          </div>
          <h1 className="page-title">Marketing Planner</h1>
        </div>

        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <Plus size={15} />
          <span>Create a Plan</span>
        </button>
      </div>

      {error && <div className="alert-error">{error}</div>}

      <div className="strategy-stats-grid">
        <div className="strategy-stat-card">
          <div className="strategy-stat-label">Total Plans</div>
          <div className="strategy-stat-value">{planners.length}</div>
        </div>
        <div className="strategy-stat-card">
          <div className="strategy-stat-label">Active Plans</div>
          <div className="strategy-stat-value" style={{ color: 'var(--primary)' }}>{activeCount}</div>
        </div>
        <div className="strategy-stat-card">
          <div className="strategy-stat-label">Total Planned Budget</div>
          <div className="strategy-stat-value">₹{totalBudget.toLocaleString('en-IN')}</div>
        </div>
      </div>

      <div className="surface-card">
        <div className="strategy-table-wrap">
          {loading ? (
            <div style={{ padding: 36, textAlign: 'center', color: 'var(--text-muted)' }}>
              Loading marketing plans...
            </div>
          ) : planners.length === 0 ? (
            <div style={{ padding: 44, textAlign: 'center', color: 'var(--text-muted)' }}>
              <div style={{ fontWeight: 600, fontSize: 15, color: 'var(--text-primary)', marginBottom: 6 }}>
                No Marketing Plans Yet
              </div>
              <p style={{ margin: '0 0 16px', fontSize: 13 }}>
                Create a marketing plan across channels, set goals, allocate budget (₹), and track timelines.
              </p>
              <button type="button" className="btn btn-primary" onClick={openCreate}>
                <Plus size={15} />
                <span>Create a Plan</span>
              </button>
            </div>
          ) : (
            <table className="strategy-table">
              <thead>
                <tr>
                  <th>Plan Name</th>
                  <th>Plan Type</th>
                  <th>Primary Goal</th>
                  <th>Budget (₹)</th>
                  <th>Timeline</th>
                  <th>Status</th>
                  {isAdmin && <th>Owner</th>}
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {planners.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{p.name}</div>
                      {p.aim && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{p.aim}</div>}
                    </td>
                    <td>{p.plan_type}</td>
                    <td>{p.primary_goal}</td>
                    <td>₹{Number(p.budget || 0).toLocaleString('en-IN')}</td>
                    <td style={{ fontSize: 12 }}>
                      {p.start_date || '—'} → {p.end_date || '—'}
                    </td>
                    <td>
                      <span className={`status-pill ${p.status === 'Active' ? 'status-active' : 'status-planned'}`}>
                        {p.status}
                      </span>
                    </td>
                    {isAdmin && <td>{p.user?.name || '—'}</td>}
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button type="button" className="btn btn-ghost" style={{ height: 28, padding: '0 8px' }} onClick={() => openEdit(p)}>
                          <Edit2 size={13} />
                        </button>
                        <button type="button" className="btn btn-ghost" style={{ height: 28, padding: '0 8px', color: 'var(--danger)' }} onClick={() => handleDelete(p)}>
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

      {/* CREATE / EDIT PLANNER MODAL */}
      {modalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>
                {editing ? 'Edit Marketing Plan' : 'Create a Planner'}
              </h2>
              <button type="button" className="header-icon-btn" onClick={() => setModalOpen(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Name *</label>
                  <input
                    className="form-input"
                    placeholder="Enter a plan name"
                    value={form.name || ''}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Aim</label>
                  <input
                    className="form-input"
                    placeholder="Enter the aim of the planner"
                    value={form.aim || ''}
                    onChange={(e) => setForm({ ...form, aim: e.target.value })}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Plan Type *</label>
                    <select className="form-select" value={form.plan_type || ''} onChange={(e) => setForm({ ...form, plan_type: e.target.value })} required>
                      <option value="" disabled>Select plan type</option>
                      <option value="Monthly Plan">Monthly Plan</option>
                      <option value="Quarterly Plan">Quarterly Plan</option>
                      <option value="Festival Campaign">Festival Campaign</option>
                      <option value="Product Launch">Product Launch</option>
                      <option value="Lead Generation">Lead Generation</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Budget</label>
                    <div className="input-group">
                      <span className="input-group-prefix">INR</span>
                      <input
                        type="number"
                        placeholder="Enter a budget amount"
                        value={form.budget ?? ''}
                        onChange={(e) => setForm({ ...form, budget: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Start Date</label>
                    <input
                      type="date"
                      className="form-input"
                      placeholder="Select a start date"
                      value={form.start_date || ''}
                      onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">End Date</label>
                    <input
                      type="date"
                      className="form-input"
                      placeholder="Select an end date"
                      value={form.end_date || ''}
                      onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                    />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Primary Goal *</label>
                    <select className="form-select" value={form.primary_goal || ''} onChange={(e) => setForm({ ...form, primary_goal: e.target.value })} required>
                      <option value="" disabled>Select primary goal</option>
                      <option value="Leads">Leads</option>
                      <option value="Sales">Sales</option>
                      <option value="Brand Awareness">Brand Awareness</option>
                      <option value="Website Traffic">Website Traffic</option>
                      <option value="Customer Retention">Customer Retention</option>
                    </select>
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Status *</label>
                    <select className="form-select" value={form.status || ''} onChange={(e) => setForm({ ...form, status: e.target.value })} required>
                      <option value="" disabled>Select status</option>
                      <option value="Active">Active</option>
                      <option value="Draft">Draft</option>
                      <option value="Completed">Completed</option>
                      <option value="Paused">Paused</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Plan'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
