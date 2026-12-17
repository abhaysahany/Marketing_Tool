import { useCallback, useEffect, useState } from 'react';
import {
  ChevronRight,
  Edit2,
  GitBranch,
  Home,
  Lock,
  Plus,
  Target,
  Trash2,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';
import './StrategyManagement.css';

function statusClass(value) {
  return `status-${String(value || '').toLowerCase().replace(/\s+/g, '-')}`;
}

export default function StrategyManagement({ initialTab = 'strategies' }) {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();

  const [tab, setTab] = useState(initialTab);
  const [summary, setSummary] = useState(null);
  const [lists, setLists] = useState({});
  const [strategies, setStrategies] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [tactics, setTactics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modal state (Admin only)
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [ov, st, cp, tc] = await Promise.all([
        apiRequest('/marketing/overview'),
        apiRequest('/marketing/strategies'),
        apiRequest('/marketing/campaigns'),
        apiRequest('/marketing/tactics'),
      ]);
      setSummary(ov.summary);
      setLists(ov.lists || {});
      setStrategies(st.strategies || []);
      setCampaigns(cp.campaigns || []);
      setTactics(tc.tactics || []);
    } catch (err) {
      setError(err.message || 'Failed to load marketing strategy data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const openCreateModal = () => {
    setEditingItem(null);
    setError('');
    if (tab === 'strategies') {
      setForm({
        name: '',
        target_audience: '',
        core_offer: '',
        primary_goal: 'Leads',
        kpi_metric: '',
        target_value: 0,
        owner: 'Marketing',
        status: 'Planned',
        notes: '',
      });
    } else if (tab === 'campaigns') {
      setForm({
        strategy_id: strategies[0]?.id || '',
        name: '',
        objective: '',
        target_audience: '',
        offer_message: '',
        channel: 'LinkedIn',
        funnel_stage: 'Conversion',
        primary_kpi: '',
        target_value: 0,
        actual_result: 0,
        budget: 0,
        owner: 'Marketing',
        status: 'Planned',
      });
    } else {
      setForm({
        campaign_id: campaigns[0]?.id || '',
        title: '',
        channel_format: 'LinkedIn',
        execution_details: '',
        owner: 'Marketing',
        priority: 'Medium',
        status: 'Not Started',
        effort_hours: 0,
        output_result: '',
        metric_value: 0,
        next_step: '',
      });
    }
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setError('');
    setForm({ ...item });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const endpointMap = {
        strategies: '/marketing/strategies',
        campaigns: '/marketing/campaigns',
        tactics: '/marketing/tactics',
      };
      const base = endpointMap[tab];
      if (editingItem) {
        await apiRequest(`${base}/${editingItem.id}`, {
          method: 'PUT',
          body: JSON.stringify(form),
        });
      } else {
        await apiRequest(base, {
          method: 'POST',
          body: JSON.stringify(form),
        });
      }
      setModalOpen(false);
      await loadAll();
    } catch (err) {
      setError(err.message || 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm('Delete this record?')) return;
    try {
      const endpointMap = {
        strategies: '/marketing/strategies',
        campaigns: '/marketing/campaigns',
        tactics: '/marketing/tactics',
      };
      await apiRequest(`${endpointMap[tab]}/${item.id}`, { method: 'DELETE' });
      await loadAll();
    } catch (err) {
      setError(err.message || 'Delete failed.');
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
        <span>Marketing Strategy</span>
        <ChevronRight size={12} />
        <span className="breadcrumb-current">
          {tab === 'strategies' ? 'Strategies' : tab === 'campaigns' ? 'Campaigns' : 'Tactics'}
        </span>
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
            <Target size={18} />
          </div>
          <div>
            <h1 className="page-title">Marketing Strategy &amp; Execution</h1>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => navigate('/strategy/genealogy')}
          >
            <GitBranch size={15} />
            <span>View Genealogy</span>
          </button>

          {isAdmin ? (
            <button type="button" className="btn btn-primary" onClick={openCreateModal}>
              <Plus size={15} />
              <span>
                New {tab === 'strategies' ? 'Strategy' : tab === 'campaigns' ? 'Campaign' : 'Tactic'}
              </span>
            </button>
          ) : (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '6px 12px',
                borderRadius: 'var(--radius-pill)',
                background: 'var(--bg-muted)',
                color: 'var(--text-secondary)',
                fontSize: 12,
                fontWeight: 500,
              }}
            >
              <Lock size={13} />
              <span>View Only (Admin creates)</span>
            </span>
          )}
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {/* Summary Stats matching Excel Dashboard */}
      {summary && (
        <div className="strategy-stats-grid">
          <div className="strategy-stat-card">
            <div className="strategy-stat-label">Strategies Total</div>
            <div className="strategy-stat-value">{summary.strategies_total}</div>
            <div className="strategy-stat-sub">{summary.active_strategies} Active</div>
          </div>
          <div className="strategy-stat-card">
            <div className="strategy-stat-label">Campaigns Total</div>
            <div className="strategy-stat-value">{summary.campaigns_total}</div>
            <div className="strategy-stat-sub">{summary.active_campaigns} Active</div>
          </div>
          <div className="strategy-stat-card">
            <div className="strategy-stat-label">Tactics Total</div>
            <div className="strategy-stat-value">{summary.tactics_total}</div>
            <div className="strategy-stat-sub">
              {summary.tactics_in_progress} In Progress · {summary.tactics_completed} Done
            </div>
          </div>
          <div className="strategy-stat-card">
            <div className="strategy-stat-label">Total Campaign Budget</div>
            <div className="strategy-stat-value">
              ₹{Number(summary.total_budget || 0).toLocaleString('en-IN')}
            </div>
            <div className="strategy-stat-sub">Across all campaigns</div>
          </div>
        </div>
      )}

      {/* Register Card */}
      <div className="surface-card">
        <div className="strategy-tabs-bar">
          <div className="strategy-tabs">
            <button
              type="button"
              className={`strategy-tab-btn ${tab === 'strategies' ? 'active' : ''}`}
              onClick={() => setTab('strategies')}
            >
              Strategies ({strategies.length})
            </button>
            <button
              type="button"
              className={`strategy-tab-btn ${tab === 'campaigns' ? 'active' : ''}`}
              onClick={() => setTab('campaigns')}
            >
              Campaigns ({campaigns.length})
            </button>
            <button
              type="button"
              className={`strategy-tab-btn ${tab === 'tactics' ? 'active' : ''}`}
              onClick={() => setTab('tactics')}
            >
              Tactics ({tactics.length})
            </button>
          </div>
        </div>

        <div className="strategy-table-wrap">
          {loading ? (
            <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)' }}>
              Loading register...
            </div>
          ) : tab === 'strategies' ? (
            <table className="strategy-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Strategy Name</th>
                  <th>Target Audience</th>
                  <th>Primary Goal</th>
                  <th>KPI / Target</th>
                  <th>Owner</th>
                  <th>Campaigns</th>
                  <th>Status</th>
                  {isAdmin && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {strategies.map((s) => (
                  <tr key={s.id}>
                    <td><span className="code-pill">{s.strategy_code}</span></td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{s.name}</div>
                      {s.core_offer && (
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                          {s.core_offer}
                        </div>
                      )}
                    </td>
                    <td>{s.target_audience || '—'}</td>
                    <td>{s.primary_goal}</td>
                    <td>
                      {s.kpi_metric || '—'} ({s.target_value})
                    </td>
                    <td>{s.owner}</td>
                    <td>{s.campaigns_count ?? 0}</td>
                    <td>
                      <span className={`status-pill ${statusClass(s.status)}`}>{s.status}</span>
                    </td>
                    {isAdmin && (
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button type="button" className="btn btn-ghost" style={{ height: 28, padding: '0 8px' }} onClick={() => openEditModal(s)}>
                            <Edit2 size={13} />
                          </button>
                          <button type="button" className="btn btn-ghost" style={{ height: 28, padding: '0 8px', color: 'var(--danger)' }} onClick={() => handleDelete(s)}>
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          ) : tab === 'campaigns' ? (
            <table className="strategy-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Strategy</th>
                  <th>Campaign Name</th>
                  <th>Channel / Stage</th>
                  <th>Primary KPI</th>
                  <th>Budget (₹)</th>
                  <th>Owner</th>
                  <th>Tactics</th>
                  <th>Status</th>
                  {isAdmin && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {campaigns.map((c) => (
                  <tr key={c.id}>
                    <td><span className="code-pill">{c.campaign_code}</span></td>
                    <td><span className="code-pill">{c.strategy?.strategy_code || '—'}</span></td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{c.name}</div>
                      {c.objective && (
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                          {c.objective}
                        </div>
                      )}
                    </td>
                    <td>
                      <div>{c.channel}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{c.funnel_stage}</div>
                    </td>
                    <td>{c.primary_kpi || '—'} ({c.target_value})</td>
                    <td>₹{Number(c.budget || 0).toLocaleString('en-IN')}</td>
                    <td>{c.owner}</td>
                    <td>{c.tactics_count ?? 0}</td>
                    <td>
                      <span className={`status-pill ${statusClass(c.status)}`}>{c.status}</span>
                    </td>
                    {isAdmin && (
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button type="button" className="btn btn-ghost" style={{ height: 28, padding: '0 8px' }} onClick={() => openEditModal(c)}>
                            <Edit2 size={13} />
                          </button>
                          <button type="button" className="btn btn-ghost" style={{ height: 28, padding: '0 8px', color: 'var(--danger)' }} onClick={() => handleDelete(c)}>
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="strategy-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Campaign</th>
                  <th>Tactic / Action</th>
                  <th>Channel</th>
                  <th>Owner</th>
                  <th>Priority</th>
                  <th>Effort</th>
                  <th>Status</th>
                  {isAdmin && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {tactics.map((t) => (
                  <tr key={t.id}>
                    <td><span className="code-pill">{t.tactic_code}</span></td>
                    <td><span className="code-pill">{t.campaign?.campaign_code || '—'}</span></td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{t.title}</div>
                      {t.next_step && (
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                          Next: {t.next_step}
                        </div>
                      )}
                    </td>
                    <td>{t.channel_format || '—'}</td>
                    <td>{t.owner}</td>
                    <td>
                      <span className={`status-pill ${statusClass(t.priority)}`}>{t.priority}</span>
                    </td>
                    <td>{t.effort_hours} hrs</td>
                    <td>
                      <span className={`status-pill ${statusClass(t.status)}`}>{t.status}</span>
                    </td>
                    {isAdmin && (
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button type="button" className="btn btn-ghost" style={{ height: 28, padding: '0 8px' }} onClick={() => openEditModal(t)}>
                            <Edit2 size={13} />
                          </button>
                          <button type="button" className="btn btn-ghost" style={{ height: 28, padding: '0 8px', color: 'var(--danger)' }} onClick={() => handleDelete(t)}>
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Admin Create / Edit Modal */}
      {modalOpen && isAdmin && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>
                {editingItem ? 'Edit' : 'Create'}{' '}
                {tab === 'strategies' ? 'Strategy' : tab === 'campaigns' ? 'Campaign' : 'Tactic'}
              </h2>
              <button type="button" className="header-icon-btn" onClick={() => setModalOpen(false)}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
              <div className="modal-body">
                {tab === 'strategies' && (
                  <>
                    <div className="form-group">
                      <label className="form-label">Strategy Name</label>
                      <input className="form-input" placeholder="e.g. US B2B Software Lead Generation" value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Target Audience / Segment</label>
                      <input className="form-input" placeholder="e.g. US small and mid-sized businesses" value={form.target_audience || ''} onChange={(e) => setForm({ ...form, target_audience: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Core Offer / Positioning</label>
                      <input className="form-input" placeholder="e.g. Custom web/app development with discovery call" value={form.core_offer || ''} onChange={(e) => setForm({ ...form, core_offer: e.target.value })} />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                      <div className="form-group">
                        <label className="form-label">Primary Goal</label>
                        <select className="form-select" value={form.primary_goal || ''} onChange={(e) => setForm({ ...form, primary_goal: e.target.value })} required>
                          <option value="" disabled>Select primary goal</option>
                          {(lists.goal_types || ['Leads', 'Brand Awareness', 'Sales']).map((g) => (
                            <option key={g} value={g}>{g}</option>
                          ))}
                        </select>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Status</label>
                        <select className="form-select" value={form.status || ''} onChange={(e) => setForm({ ...form, status: e.target.value })} required>
                          <option value="" disabled>Select status</option>
                          {(lists.strategy_statuses || ['Planned', 'Active']).map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                      <div className="form-group">
                        <label className="form-label">KPI Metric</label>
                        <input className="form-input" placeholder="e.g. Qualified leads" value={form.kpi_metric || ''} onChange={(e) => setForm({ ...form, kpi_metric: e.target.value })} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Target Value</label>
                        <input type="number" className="form-input" placeholder="e.g. 50" value={form.target_value ?? ''} onChange={(e) => setForm({ ...form, target_value: e.target.value })} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Owner</label>
                        <select className="form-select" value={form.owner || ''} onChange={(e) => setForm({ ...form, owner: e.target.value })} required>
                          <option value="" disabled>Select owner</option>
                          {(lists.owners || ['Marketing', 'Business Development']).map((o) => (
                            <option key={o} value={o}>{o}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </>
                )}

                {tab === 'campaigns' && (
                  <>
                    <div className="form-group">
                      <label className="form-label">Parent Strategy</label>
                      <select className="form-select" value={form.strategy_id || ''} onChange={(e) => setForm({ ...form, strategy_id: e.target.value })} required>
                        <option value="" disabled>Select parent strategy</option>
                        {strategies.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.strategy_code} — {s.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Campaign Name</label>
                      <input className="form-input" placeholder="e.g. LinkedIn Founder Outreach" value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Campaign Objective</label>
                      <input className="form-input" placeholder="e.g. Book qualified discovery calls" value={form.objective || ''} onChange={(e) => setForm({ ...form, objective: e.target.value })} />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                      <div className="form-group">
                        <label className="form-label">Channel</label>
                        <select className="form-select" value={form.channel || ''} onChange={(e) => setForm({ ...form, channel: e.target.value })} required>
                          <option value="" disabled>Select channel</option>
                          {(lists.channels || ['LinkedIn', 'Email', 'WhatsApp']).map((ch) => (
                            <option key={ch} value={ch}>{ch}</option>
                          ))}
                        </select>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Funnel Stage</label>
                        <select className="form-select" value={form.funnel_stage || ''} onChange={(e) => setForm({ ...form, funnel_stage: e.target.value })} required>
                          <option value="" disabled>Select funnel stage</option>
                          {(lists.funnel_stages || ['Awareness', 'Consideration', 'Conversion']).map((fs) => (
                            <option key={fs} value={fs}>{fs}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                      <div className="form-group">
                        <label className="form-label">Budget (₹)</label>
                        <input type="number" className="form-input" placeholder="e.g. 15000" value={form.budget ?? ''} onChange={(e) => setForm({ ...form, budget: e.target.value })} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Owner</label>
                        <select className="form-select" value={form.owner || ''} onChange={(e) => setForm({ ...form, owner: e.target.value })} required>
                          <option value="" disabled>Select owner</option>
                          {(lists.owners || ['Marketing', 'Business Development']).map((o) => (
                            <option key={o} value={o}>{o}</option>
                          ))}
                        </select>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Status</label>
                        <select className="form-select" value={form.status || ''} onChange={(e) => setForm({ ...form, status: e.target.value })} required>
                          <option value="" disabled>Select status</option>
                          {(lists.campaign_statuses || ['Idea', 'Planned', 'Active']).map((st) => (
                            <option key={st} value={st}>{st}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </>
                )}

                {tab === 'tactics' && (
                  <>
                    <div className="form-group">
                      <label className="form-label">Parent Campaign</label>
                      <select className="form-select" value={form.campaign_id || ''} onChange={(e) => setForm({ ...form, campaign_id: e.target.value })} required>
                        <option value="" disabled>Select parent campaign</option>
                        {campaigns.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.campaign_code} — {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Tactic / Action</label>
                      <input className="form-input" placeholder="e.g. Build a list of 100 relevant founders" value={form.title || ''} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Execution Details</label>
                      <input className="form-input" placeholder="Describe steps, ICP filters, or execution notes" value={form.execution_details || ''} onChange={(e) => setForm({ ...form, execution_details: e.target.value })} />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                      <div className="form-group">
                        <label className="form-label">Channel / Format</label>
                        <select className="form-select" value={form.channel_format || ''} onChange={(e) => setForm({ ...form, channel_format: e.target.value })}>
                          <option value="" disabled>Select channel / format</option>
                          {(lists.channels || ['LinkedIn', 'Email', 'WhatsApp']).map((ch) => (
                            <option key={ch} value={ch}>{ch}</option>
                          ))}
                        </select>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Priority</label>
                        <select className="form-select" value={form.priority || ''} onChange={(e) => setForm({ ...form, priority: e.target.value })} required>
                          <option value="" disabled>Select priority</option>
                          {(lists.priorities || ['High', 'Medium', 'Low']).map((p) => (
                            <option key={p} value={p}>{p}</option>
                          ))}
                        </select>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Status</label>
                        <select className="form-select" value={form.status || ''} onChange={(e) => setForm({ ...form, status: e.target.value })} required>
                          <option value="" disabled>Select status</option>
                          {(lists.tactic_statuses || ['Not Started', 'In Progress', 'Completed']).map((st) => (
                            <option key={st} value={st}>{st}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                      <div className="form-group">
                        <label className="form-label">Owner</label>
                        <select className="form-select" value={form.owner || ''} onChange={(e) => setForm({ ...form, owner: e.target.value })} required>
                          <option value="" disabled>Select owner</option>
                          {(lists.owners || ['Marketing', 'Content']).map((o) => (
                            <option key={o} value={o}>{o}</option>
                          ))}
                        </select>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Effort (hrs)</label>
                        <input type="number" step="0.5" className="form-input" placeholder="e.g. 4.0" value={form.effort_hours ?? ''} onChange={(e) => setForm({ ...form, effort_hours: e.target.value })} />
                      </div>
                    </div>
                  </>
                )}
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
