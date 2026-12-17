import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CalendarClock,
  ChevronRight,
  DollarSign,
  Filter,
  Home,
  Image as ImageIcon,
  Link2,
  Target,
  Users,
  Wand2,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';
import './StrategyManagement.css';

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const [metrics, setMetrics] = useState(null);
  const [followUps, setFollowUps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest('/dashboard/overview')
      .then((res) => {
        setMetrics(res.metrics || {});
        setFollowUps(res.follow_ups_due || []);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppLayout>
      <div className="breadcrumb-trail">
        <span className="breadcrumb-link">
          <Home size={12} />
          <span>Home</span>
        </span>
        <ChevronRight size={12} />
        <span className="breadcrumb-current">Dashboard</span>
      </div>

      {/* Personalized Greeting */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 14,
          marginBottom: 20,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              backgroundColor: 'var(--primary-soft)',
              color: 'var(--primary)',
              border: '1px solid #c7d2fe',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: 17,
            }}
          >
            {(user?.name || 'U')[0].toUpperCase()}
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: 19, fontWeight: 700, color: 'var(--text-primary)' }}>
              Hey {user?.name || 'Marketer'}, welcome to your Marketing Hub
            </h1>
            <p style={{ margin: '2px 0 0', fontSize: 13, color: 'var(--text-muted)' }}>
              {isAdmin ? 'Root Admin View — live metrics across your entire workspace' : 'Live overview of your contacts, leads, strategies, and saved creatives'}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-outline" onClick={() => navigate('/contacts')}>
            <Users size={15} />
            <span>Manage Contacts</span>
          </button>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/marketing-tools/generate')}>
            <Wand2 size={15} />
            <span>Generate Content</span>
          </button>
        </div>
      </div>

      {/* Live KPI Cards */}
      <div className="strategy-stats-grid" style={{ marginBottom: 20 }}>
        <div className="strategy-stat-card" style={{ cursor: 'pointer' }} onClick={() => navigate('/contacts')}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="strategy-stat-label">Total Contacts</span>
            <Users size={16} color="var(--primary)" />
          </div>
          <div className="strategy-stat-value">{loading ? '—' : metrics?.total_contacts ?? 0}</div>
          <div className="strategy-stat-sub">Ready for WhatsApp outreach</div>
        </div>

        <div className="strategy-stat-card" style={{ cursor: 'pointer' }} onClick={() => navigate('/lead-generation/leads')}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="strategy-stat-label">Leads &amp; Pipeline</span>
            <Filter size={16} color="#059669" />
          </div>
          <div className="strategy-stat-value">{loading ? '—' : metrics?.total_leads ?? 0}</div>
          <div className="strategy-stat-sub">
            {metrics?.open_leads ?? 0} Open · {metrics?.deals_won ?? 0} Won
          </div>
        </div>

        <div className="strategy-stat-card" style={{ cursor: 'pointer' }} onClick={() => navigate('/lead-generation/dashboard')}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="strategy-stat-label">Pipeline Value (USD)</span>
            <DollarSign size={16} color="#d97706" />
          </div>
          <div className="strategy-stat-value">
            ${Number(metrics?.pipeline_value || 0).toLocaleString('en-US')}
          </div>
          <div className="strategy-stat-sub">
            Won: ${Number(metrics?.won_value || 0).toLocaleString('en-US')}
          </div>
        </div>

        <div className="strategy-stat-card" style={{ cursor: 'pointer' }} onClick={() => navigate('/strategy/genealogy')}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="strategy-stat-label">Active Strategies</span>
            <Target size={16} color="#7c3aed" />
          </div>
          <div className="strategy-stat-value">{loading ? '—' : metrics?.active_strategies ?? 0}</div>
          <div className="strategy-stat-sub">{metrics?.active_campaigns ?? 0} Active Campaigns</div>
        </div>

        <div className="strategy-stat-card" style={{ cursor: 'pointer' }} onClick={() => navigate('/library/templates')}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="strategy-stat-label">Saved Creatives</span>
            <ImageIcon size={16} color="#0284c7" />
          </div>
          <div className="strategy-stat-value">{loading ? '—' : metrics?.saved_templates ?? 0}</div>
          <div className="strategy-stat-sub">{metrics?.saved_texts ?? 0} Saved Texts</div>
        </div>
      </div>

      {/* Bottom 2-Column Section: Today's Follow-ups Due + Quick Launch Tools */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.35fr 1fr', gap: 18, alignItems: 'start' }}>
        <div className="surface-card" style={{ overflow: 'hidden' }}>
          <div
            style={{
              padding: '14px 18px',
              borderBottom: '1px solid var(--border-color)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
              <CalendarClock size={16} color="#d97706" />
              <span>Follow-ups Due Today &amp; Overdue</span>
            </span>
            <button
              type="button"
              className="btn btn-ghost"
              style={{ height: 28, fontSize: 12 }}
              onClick={() => navigate('/lead-generation/leads')}
            >
              View All Leads
            </button>
          </div>

          {followUps.length === 0 ? (
            <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
              No follow-ups due today. Add leads or schedule follow-up dates in Lead Generation.
            </div>
          ) : (
            <table className="strategy-table">
              <thead>
                <tr>
                  <th>Lead</th>
                  <th>Status</th>
                  <th>Due Date</th>
                  <th>Value</th>
                </tr>
              </thead>
              <tbody>
                {followUps.map((lead) => (
                  <tr key={lead.id} style={{ cursor: 'pointer' }} onClick={() => navigate('/lead-generation/leads')}>
                    <td>
                      <span className="code-pill">{lead.lead_code}</span>{' '}
                      <span style={{ fontWeight: 600 }}>{lead.company_name}</span>
                    </td>
                    <td>
                      <span className="status-pill status-medium">{lead.lead_status}</span>
                    </td>
                    <td>{lead.next_follow_up_date}</td>
                    <td>${Number(lead.estimated_deal_value || 0).toLocaleString('en-US')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Quick Launch Marketing Tools */}
        <div className="surface-card" style={{ padding: 18 }}>
          <h2 style={{ margin: '0 0 14px', fontSize: 15, fontWeight: 600 }}>Quick Marketing Actions</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              {
                title: 'Send WhatsApp to Contacts',
                desc: 'Pick a saved contact & send a Text Library message',
                path: '/contacts',
                icon: Users,
              },
              {
                title: 'Design Poster in Studio Editor',
                desc: 'Customize image templates and save to Template Library',
                path: '/marketing-tools/generate',
                icon: Wand2,
              },
              {
                title: 'Create UTM & QR Campaign Link',
                desc: 'Generate trackable links & QR codes for ads/flyers',
                path: '/digital-marketing/utm-qr',
                icon: Link2,
              },
              {
                title: 'View Strategy Genealogy',
                desc: 'Inspect Strategy → Campaign → Tactics hierarchy',
                path: '/strategy/genealogy',
                icon: Target,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => navigate(item.path)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    padding: '11px 14px',
                    borderRadius: 8,
                    border: '1px solid var(--border-color)',
                    background: 'var(--bg-canvas)',
                    cursor: 'pointer',
                    textAlign: 'left',
                    fontFamily: 'inherit',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                    <span
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 7,
                        background: 'var(--primary-soft)',
                        color: 'var(--primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Icon size={15} />
                    </span>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--text-primary)' }}>{item.title}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{item.desc}</div>
                    </div>
                  </div>
                  <ArrowRight size={15} color="var(--text-muted)" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
