import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Edit2,
  Filter,
  Home,
  MessageSquarePlus,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';
import './StrategyManagement.css';

function statusBadgeClass(val) {
  const s = String(val || '').toLowerCase();
  if (s === 'won' || s === 'interested' || s === 'meeting booked') return 'status-completed';
  if (s === 'lost' || s === 'not interested') return 'status-blocked';
  if (s === 'follow-up due' || s === 'proposal sent' || s === 'negotiation') return 'status-medium';
  return 'status-planned';
}

export default function LeadGeneration({ initialTab = 'dashboard' }) {
  const navigate = useNavigate();
  const { isAdmin, user } = useAuth();

  const [tab, setTab] = useState(initialTab); // dashboard | leads | activities | tracker

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);
  const [summary, setSummary] = useState(null);
  const [byStatus, setByStatus] = useState([]);
  const [bySource, setBySource] = useState([]);
  const [lists, setLists] = useState({});
  const [teamUsers, setTeamUsers] = useState([]);

  const [leads, setLeads] = useState([]);
  const [activities, setActivities] = useState([]);
  const [trackers, setTrackers] = useState([]);

  const [selectedUserId, setSelectedUserId] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modals
  const [leadModalOpen, setLeadModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [leadForm, setLeadForm] = useState({});

  const [activityModalOpen, setActivityModalOpen] = useState(false);
  const [activityForm, setActivityForm] = useState({});

  const [trackerModalOpen, setTrackerModalOpen] = useState(false);
  const [trackerForm, setTrackerForm] = useState({});

  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const userParam = isAdmin && selectedUserId ? `user_id=${selectedUserId}` : '';
      const leadParams = new URLSearchParams();
      if (userParam) leadParams.set('user_id', selectedUserId);
      if (statusFilter) leadParams.set('status', statusFilter);
      if (search.trim()) leadParams.set('search', search.trim());

      const [dashRes, leadsRes, actRes, trkRes] = await Promise.all([
        apiRequest(`/leads/dashboard${userParam ? `?${userParam}` : ''}`),
        apiRequest(`/leads${leadParams.toString() ? `?${leadParams.toString()}` : ''}`),
        apiRequest(`/leads/activities${userParam ? `?${userParam}` : ''}`),
        apiRequest(`/leads/trackers${userParam ? `?${userParam}` : ''}`),
      ]);

      setSummary(dashRes.summary);
      setByStatus(dashRes.by_status || []);
      setBySource(dashRes.by_source || []);
      setLists(dashRes.lists || {});
      setTeamUsers(dashRes.users || []);
      setLeads(leadsRes.leads || []);
      setActivities(actRes.activities || []);
      setTrackers(trkRes.trackers || []);
    } catch (err) {
      setError(err.message || 'Failed to load lead generation data.');
    } finally {
      setLoading(false);
    }
  }, [isAdmin, selectedUserId, statusFilter, search]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openNewLead = () => {
    setEditingLead(null);
    setLeadForm({
      company_name: '',
      country: '',
      state: '',
      city: '',
      lead_type: '',
      industry: '',
      contact_name: '',
      email: '',
      mobile_whatsapp: '',
      estimated_deal_value: '',
      source_type: '',
      lead_status: 'New',
      next_follow_up_date: '',
    });
    setLeadModalOpen(true);
  };

  const openEditLead = (lead) => {
    setEditingLead(lead);
    setLeadForm({
      ...lead,
      estimated_deal_value: lead.estimated_deal_value ?? '',
      next_follow_up_date: lead.next_follow_up_date || '',
    });
    setLeadModalOpen(true);
  };

  const handleSaveLead = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...leadForm,
        estimated_deal_value: leadForm.estimated_deal_value === '' ? 0 : Number(leadForm.estimated_deal_value),
        next_follow_up_date: leadForm.next_follow_up_date || null,
      };
      if (editingLead) {
        await apiRequest(`/leads/${editingLead.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest('/leads', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      setLeadModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to save lead.');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStatus = async (lead, nextStatus) => {
    try {
      await apiRequest(`/leads/${lead.id}`, {
        method: 'PUT',
        body: JSON.stringify({ lead_status: nextStatus }),
      });
      await loadData();
    } catch (err) {
      setError(err.message || 'Could not update lead status.');
    }
  };

  const handleDeleteLead = async (lead) => {
    if (!window.confirm(`Delete lead ${lead.lead_code} (${lead.company_name})?`)) return;
    try {
      await apiRequest(`/leads/${lead.id}`, { method: 'DELETE' });
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to delete lead.');
    }
  };

  const openNewActivity = (preselectedLeadId = '') => {
    setActivityForm({
      lead_id: preselectedLeadId || '',
      activity_date: new Date().toISOString().slice(0, 10),
      activity_type: '',
      outcome: '',
      next_follow_up_date: '',
      notes: '',
    });
    setActivityModalOpen(true);
  };

  const handleSaveActivity = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await apiRequest('/leads/activities', {
        method: 'POST',
        body: JSON.stringify({
          ...activityForm,
          next_follow_up_date: activityForm.next_follow_up_date || null,
        }),
      });
      setActivityModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to log activity.');
    } finally {
      setSaving(false);
    }
  };

  const openNewTracker = () => {
    setTrackerForm({
      track_date: new Date().toISOString().slice(0, 10),
      team_member: user?.name || '',
      new_leads: '',
      calls_made: '',
      emails_messages: '',
      follow_ups: '',
      meetings: '',
      deals_won: '',
      notes: '',
    });
    setTrackerModalOpen(true);
  };

  const handleSaveTracker = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await apiRequest('/leads/trackers', {
        method: 'POST',
        body: JSON.stringify({
          ...trackerForm,
          new_leads: Number(trackerForm.new_leads || 0),
          calls_made: Number(trackerForm.calls_made || 0),
          emails_messages: Number(trackerForm.emails_messages || 0),
          follow_ups: Number(trackerForm.follow_ups || 0),
          meetings: Number(trackerForm.meetings || 0),
          deals_won: Number(trackerForm.deals_won || 0),
        }),
      });
      setTrackerModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to save daily tracker.');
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
        <span>Workspace</span>
        <ChevronRight size={12} />
        <span className="breadcrumb-current">Lead Generation</span>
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
            <Filter size={18} />
          </div>
          <div>
            <h1 className="page-title">
              Lead Generation {isAdmin ? '(All Team Leads)' : '(My Leads)'}
            </h1>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          {isAdmin && teamUsers.length > 0 && (
            <select
              className="form-select"
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              style={{ width: 190, height: 38 }}
            >
              <option value="">All Team Members</option>
              {teamUsers.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          )}

          <button type="button" className="btn btn-outline" onClick={() => openNewActivity('')}>
            <MessageSquarePlus size={15} />
            <span>Log Follow-up</span>
          </button>

          <button type="button" className="btn btn-primary" onClick={openNewLead}>
            <Plus size={15} />
            <span>Add Lead</span>
          </button>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {/* Top Tabs */}
      <div className="surface-card" style={{ marginBottom: 18 }}>
        <div className="strategy-tabs-bar">
          <div className="strategy-tabs">
            {[
              { key: 'dashboard', label: 'Dashboard' },
              { key: 'leads', label: `Leads Register (${leads.length})` },
              { key: 'activities', label: `Activities (${activities.length})` },
              { key: 'tracker', label: `Daily Tracker (${trackers.length})` },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                className={`strategy-tab-btn ${tab === t.key ? 'active' : ''}`}
                onClick={() => setTab(t.key)}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === 'leads' && (
            <div style={{ display: 'flex', gap: 8, padding: '8px 0' }}>
              <div style={{ position: 'relative' }}>
                <Search size={14} style={{ position: 'absolute', left: 10, top: 11, color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  className="form-input"
                  placeholder="Search company, contact, ID..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  style={{ height: 34, paddingLeft: 30, width: 210 }}
                />
              </div>
              <select
                className="form-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={{ height: 34, width: 165 }}
              >
                <option value="">All Lead Statuses</option>
                {(lists.lead_statuses || []).map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>
          )}

          {tab === 'tracker' && (
            <button type="button" className="btn btn-outline" style={{ height: 32 }} onClick={openNewTracker}>
              <Plus size={14} />
              <span>Add Daily Entry</span>
            </button>
          )}
        </div>

        {/* TAB 1: DASHBOARD */}
        {tab === 'dashboard' && (
          <div style={{ padding: 20 }}>
            <div className="strategy-stats-grid">
              <div className="strategy-stat-card">
                <div className="strategy-stat-label">Total Leads</div>
                <div className="strategy-stat-value">{summary?.total_leads ?? 0}</div>
              </div>
              <div className="strategy-stat-card">
                <div className="strategy-stat-label">Open Leads</div>
                <div className="strategy-stat-value">{summary?.open_leads ?? 0}</div>
              </div>
              <div className="strategy-stat-card">
                <div className="strategy-stat-label">Follow-ups Due</div>
                <div className="strategy-stat-value" style={{ color: '#d97706' }}>
                  {summary?.follow_ups_due ?? 0}
                </div>
              </div>
              <div className="strategy-stat-card">
                <div className="strategy-stat-label">Deals Won</div>
                <div className="strategy-stat-value" style={{ color: 'var(--success)' }}>
                  {summary?.deals_won ?? 0}
                </div>
              </div>
              <div className="strategy-stat-card">
                <div className="strategy-stat-label">Pipeline Value (USD)</div>
                <div className="strategy-stat-value">
                  ${Number(summary?.pipeline_value || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </div>
              </div>
              <div className="strategy-stat-card">
                <div className="strategy-stat-label">Won Value (USD)</div>
                <div className="strategy-stat-value" style={{ color: 'var(--success)' }}>
                  ${Number(summary?.won_value || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
              <div className="surface-card" style={{ overflow: 'hidden' }}>
                <div style={{ padding: '12px 16px', fontWeight: 600, borderBottom: '1px solid var(--border-color)', background: '#f8fafc' }}>
                  LEADS BY STATUS
                </div>
                <table className="strategy-table">
                  <tbody>
                    {byStatus.map((row) => (
                      <tr key={row.label}>
                        <td>{row.label}</td>
                        <td style={{ textAlign: 'right', fontWeight: 600 }}>{row.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="surface-card" style={{ overflow: 'hidden' }}>
                <div style={{ padding: '12px 16px', fontWeight: 600, borderBottom: '1px solid var(--border-color)', background: '#f8fafc' }}>
                  LEADS BY SOURCE
                </div>
                <table className="strategy-table">
                  <tbody>
                    {bySource.map((row) => (
                      <tr key={row.label}>
                        <td>{row.label}</td>
                        <td style={{ textAlign: 'right', fontWeight: 600 }}>{row.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: LEADS REGISTER */}
        {tab === 'leads' && (
          <div className="strategy-table-wrap">
            {loading ? (
              <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)' }}>Loading leads...</div>
            ) : leads.length === 0 ? (
              <div style={{ padding: 36, textAlign: 'center', color: 'var(--text-muted)' }}>
                No leads found. Click <strong>Add Lead</strong> to create your first lead.
              </div>
            ) : (
              <table className="strategy-table">
                <thead>
                  <tr>
                    <th>Lead ID</th>
                    <th>Company</th>
                    <th>Contact</th>
                    <th>Source / Type</th>
                    <th>Deal (USD)</th>
                    <th>Follow-up</th>
                    <th>Status</th>
                    {isAdmin && <th>Owner</th>}
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {leads.map((lead) => (
                    <tr key={lead.id}>
                      <td><span className="code-pill">{lead.lead_code}</span></td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{lead.company_name}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          {[lead.city, lead.state, lead.country].filter(Boolean).join(', ') || lead.industry || '—'}
                        </div>
                      </td>
                      <td>
                        <div>{lead.contact_name || '—'}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          {lead.email || lead.mobile_whatsapp || '—'}
                        </div>
                      </td>
                      <td>
                        <div>{lead.source_type || '—'}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{lead.lead_type || ''}</div>
                      </td>
                      <td>${Number(lead.estimated_deal_value || 0).toLocaleString('en-US')}</td>
                      <td>{lead.next_follow_up_date || '—'}</td>
                      <td>
                        <span className={`status-pill ${statusBadgeClass(lead.lead_status)}`}>
                          {lead.lead_status}
                        </span>
                      </td>
                      {isAdmin && <td>{lead.user?.name || '—'}</td>}
                      <td>
                        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{ height: 28, padding: '0 8px', fontSize: 11.5 }}
                            onClick={() => openNewActivity(lead.id)}
                            title="Log Follow-up"
                          >
                            Follow-up
                          </button>
                          {lead.lead_status !== 'Won' && (
                            <button
                              type="button"
                              className="btn btn-ghost"
                              style={{ height: 28, padding: '0 8px', fontSize: 11.5, color: '#059669' }}
                              onClick={() => handleQuickStatus(lead, 'Won')}
                              title="Mark Deal Won"
                            >
                              <CheckCircle2 size={13} />
                              <span>Won</span>
                            </button>
                          )}
                          <button type="button" className="btn btn-ghost" style={{ height: 28, padding: '0 8px' }} onClick={() => openEditLead(lead)}>
                            <Edit2 size={13} />
                          </button>
                          <button type="button" className="btn btn-ghost" style={{ height: 28, padding: '0 8px', color: 'var(--danger)' }} onClick={() => handleDeleteLead(lead)}>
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
        )}

        {/* TAB 3: ACTIVITIES */}
        {tab === 'activities' && (
          <div className="strategy-table-wrap">
            {activities.length === 0 ? (
              <div style={{ padding: 36, textAlign: 'center', color: 'var(--text-muted)' }}>
                No activities logged yet. Click <strong>Log Follow-up</strong> to record calls, emails, or meetings.
              </div>
            ) : (
              <table className="strategy-table">
                <thead>
                  <tr>
                    <th>Activity ID</th>
                    <th>Date</th>
                    <th>Lead</th>
                    <th>Type</th>
                    <th>Notes / Discussion</th>
                    <th>Outcome</th>
                    <th>Next Follow-up</th>
                    {isAdmin && <th>User</th>}
                  </tr>
                </thead>
                <tbody>
                  {activities.map((act) => (
                    <tr key={act.id}>
                      <td><span className="code-pill">{act.activity_code}</span></td>
                      <td>{act.activity_date}</td>
                      <td>
                        <span className="code-pill">{act.lead?.lead_code}</span>{' '}
                        <span style={{ fontWeight: 500 }}>{act.lead?.company_name}</span>
                      </td>
                      <td>{act.activity_type}</td>
                      <td>{act.notes || '—'}</td>
                      <td>
                        {act.outcome ? (
                          <span className={`status-pill ${statusBadgeClass(act.outcome)}`}>{act.outcome}</span>
                        ) : '—'}
                      </td>
                      <td>{act.next_follow_up_date || '—'}</td>
                      {isAdmin && <td>{act.user?.name || '—'}</td>}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* TAB 4: DAILY TRACKER */}
        {tab === 'tracker' && (
          <div className="strategy-table-wrap">
            {trackers.length === 0 ? (
              <div style={{ padding: 36, textAlign: 'center', color: 'var(--text-muted)' }}>
                No daily tracker entries yet. Click <strong>Add Daily Entry</strong> to log today&apos;s work.
              </div>
            ) : (
              <table className="strategy-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Team Member</th>
                    <th>New Leads</th>
                    <th>Calls</th>
                    <th>Emails / Msg</th>
                    <th>Follow-ups</th>
                    <th>Meetings</th>
                    <th>Deals Won</th>
                    <th>Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {trackers.map((tr) => (
                    <tr key={tr.id}>
                      <td>{tr.track_date}</td>
                      <td style={{ fontWeight: 600 }}>{tr.team_member}</td>
                      <td>{tr.new_leads}</td>
                      <td>{tr.calls_made}</td>
                      <td>{tr.emails_messages}</td>
                      <td>{tr.follow_ups}</td>
                      <td>{tr.meetings}</td>
                      <td style={{ fontWeight: 600, color: 'var(--success)' }}>{tr.deals_won}</td>
                      <td>{tr.notes || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>

      {/* ADD / EDIT LEAD MODAL */}
      {leadModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>
                {editingLead ? `Edit Lead (${editingLead.lead_code})` : 'Add New Lead'}
              </h2>
              <button type="button" className="header-icon-btn" onClick={() => setLeadModalOpen(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSaveLead} style={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Company Name</label>
                  <input
                    className="form-input"
                    placeholder="e.g. Acme Healthcare Tech"
                    value={leadForm.company_name || ''}
                    onChange={(e) => setLeadForm({ ...leadForm, company_name: e.target.value })}
                    required
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Country</label>
                    <input className="form-input" placeholder="e.g. USA" value={leadForm.country || ''} onChange={(e) => setLeadForm({ ...leadForm, country: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">State</label>
                    <input className="form-input" placeholder="e.g. California" value={leadForm.state || ''} onChange={(e) => setLeadForm({ ...leadForm, state: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">City</label>
                    <input className="form-input" placeholder="e.g. Austin" value={leadForm.city || ''} onChange={(e) => setLeadForm({ ...leadForm, city: e.target.value })} />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Lead Type</label>
                    <select className="form-select" value={leadForm.lead_type || ''} onChange={(e) => setLeadForm({ ...leadForm, lead_type: e.target.value })}>
                      <option value="" disabled>Select lead type</option>
                      {(lists.lead_types || []).map((lt) => (
                        <option key={lt} value={lt}>{lt}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Industry</label>
                    <select className="form-select" value={leadForm.industry || ''} onChange={(e) => setLeadForm({ ...leadForm, industry: e.target.value })}>
                      <option value="" disabled>Select industry</option>
                      {(lists.industries || []).map((ind) => (
                        <option key={ind} value={ind}>{ind}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Contact Name</label>
                    <input className="form-input" placeholder="e.g. John Carter" value={leadForm.contact_name || ''} onChange={(e) => setLeadForm({ ...leadForm, contact_name: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email</label>
                    <input type="email" className="form-input" placeholder="e.g. john@acme.com" value={leadForm.email || ''} onChange={(e) => setLeadForm({ ...leadForm, email: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Mobile / WhatsApp</label>
                    <input className="form-input" placeholder="e.g. +1 555 234 5678" value={leadForm.mobile_whatsapp || ''} onChange={(e) => setLeadForm({ ...leadForm, mobile_whatsapp: e.target.value })} />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Source Type</label>
                    <select className="form-select" value={leadForm.source_type || ''} onChange={(e) => setLeadForm({ ...leadForm, source_type: e.target.value })}>
                      <option value="" disabled>Select lead source</option>
                      {(lists.source_types || []).map((src) => (
                        <option key={src} value={src}>{src}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Lead Status</label>
                    <select className="form-select" value={leadForm.lead_status || ''} onChange={(e) => setLeadForm({ ...leadForm, lead_status: e.target.value })} required>
                      <option value="" disabled>Select lead status</option>
                      {(lists.lead_statuses || []).map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Estimated Deal Value (USD)</label>
                    <input type="number" step="0.01" className="form-input" placeholder="e.g. 2500" value={leadForm.estimated_deal_value ?? ''} onChange={(e) => setLeadForm({ ...leadForm, estimated_deal_value: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Next Follow-up Date</label>
                    <input type="date" className="form-input" placeholder="Select follow-up date" value={leadForm.next_follow_up_date || ''} onChange={(e) => setLeadForm({ ...leadForm, next_follow_up_date: e.target.value })} />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setLeadModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Lead'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* LOG ACTIVITY / FOLLOW-UP MODAL */}
      {activityModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Log Follow-up / Activity</h2>
              <button type="button" className="header-icon-btn" onClick={() => setActivityModalOpen(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSaveActivity} style={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Select Lead</label>
                  <select className="form-select" value={activityForm.lead_id || ''} onChange={(e) => setActivityForm({ ...activityForm, lead_id: e.target.value })} required>
                    <option value="" disabled>Select lead to log activity</option>
                    {leads.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.lead_code} — {l.company_name}
                      </option>
                    ))}
                  </select>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Activity Type</label>
                    <select className="form-select" value={activityForm.activity_type || ''} onChange={(e) => setActivityForm({ ...activityForm, activity_type: e.target.value })} required>
                      <option value="" disabled>Select activity type</option>
                      {(lists.activity_types || []).map((at) => (
                        <option key={at} value={at}>{at}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Outcome</label>
                    <select className="form-select" value={activityForm.outcome || ''} onChange={(e) => setActivityForm({ ...activityForm, outcome: e.target.value })}>
                      <option value="" disabled>Select outcome</option>
                      {(lists.outcomes || []).map((oc) => (
                        <option key={oc} value={oc}>{oc}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Activity Date</label>
                    <input type="date" className="form-input" placeholder="Select date" value={activityForm.activity_date || ''} onChange={(e) => setActivityForm({ ...activityForm, activity_date: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Next Follow-up Date</label>
                    <input type="date" className="form-input" placeholder="Select next follow-up" value={activityForm.next_follow_up_date || ''} onChange={(e) => setActivityForm({ ...activityForm, next_follow_up_date: e.target.value })} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Notes / Discussion</label>
                  <textarea
                    className="form-input"
                    style={{ height: 84, paddingTop: 10 }}
                    placeholder="Write call notes, email summary, or next steps..."
                    value={activityForm.notes || ''}
                    onChange={(e) => setActivityForm({ ...activityForm, notes: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setActivityModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Activity'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DAILY TRACKER MODAL */}
      {trackerModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Add Daily Tracker Entry</h2>
              <button type="button" className="header-icon-btn" onClick={() => setTrackerModalOpen(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSaveTracker} style={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
              <div className="modal-body">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Date</label>
                    <input type="date" className="form-input" placeholder="Select date" value={trackerForm.track_date || ''} onChange={(e) => setTrackerForm({ ...trackerForm, track_date: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Team Member</label>
                    <input className="form-input" placeholder="e.g. Abhay" value={trackerForm.team_member || ''} onChange={(e) => setTrackerForm({ ...trackerForm, team_member: e.target.value })} required />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">New Leads</label>
                    <input type="number" className="form-input" placeholder="e.g. 10" value={trackerForm.new_leads} onChange={(e) => setTrackerForm({ ...trackerForm, new_leads: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Calls Made</label>
                    <input type="number" className="form-input" placeholder="e.g. 15" value={trackerForm.calls_made} onChange={(e) => setTrackerForm({ ...trackerForm, calls_made: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Emails / Messages</label>
                    <input type="number" className="form-input" placeholder="e.g. 25" value={trackerForm.emails_messages} onChange={(e) => setTrackerForm({ ...trackerForm, emails_messages: e.target.value })} />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Follow-ups</label>
                    <input type="number" className="form-input" placeholder="e.g. 8" value={trackerForm.follow_ups} onChange={(e) => setTrackerForm({ ...trackerForm, follow_ups: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Meetings</label>
                    <input type="number" className="form-input" placeholder="e.g. 2" value={trackerForm.meetings} onChange={(e) => setTrackerForm({ ...trackerForm, meetings: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Deals Won</label>
                    <input type="number" className="form-input" placeholder="e.g. 1" value={trackerForm.deals_won} onChange={(e) => setTrackerForm({ ...trackerForm, deals_won: e.target.value })} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Notes</label>
                  <input className="form-input" placeholder="Optional daily summary notes" value={trackerForm.notes || ''} onChange={(e) => setTrackerForm({ ...trackerForm, notes: e.target.value })} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setTrackerModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Entry'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
